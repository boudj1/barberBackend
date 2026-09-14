package com.barbershop;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Exercises the real HTTP endpoints end-to-end (JSON in, JSON out) against an
 * in-memory H2 database, asserting the exact response shapes the React
 * frontend (QueueEnrollPage/ClientQueuePage/AdminDashboard) reads.
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.MOCK)
@AutoConfigureMockMvc
@ActiveProfiles("test")
class QueueFlowIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void publicQueueJourney_enrollThenPollThenConfirm() throws Exception {
        // 1) Enroll - public, no token
        MvcResult enrollResult = mockMvc.perform(post("/api/queue/enroll")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"Alice\",\"phone\":\"+15551234\"}"))
                .andExpect(status().isCreated())
                .andReturn();

        JsonNode enrollBody = objectMapper.readTree(enrollResult.getResponse().getContentAsString());
        assertThat(enrollBody.get("success").asBoolean()).isTrue();
        assertThat(enrollBody.get("client").get("position").asInt()).isEqualTo(1);
        assertThat(enrollBody.get("client").get("status").asText()).isEqualTo("waiting");
        assertThat(enrollBody.get("message").asText()).isEqualTo("You are #1 in line. People ahead: 0");
        long clientId = enrollBody.get("client").get("id").asLong();

        // 2) Poll status - public, no token - matches ClientQueuePage.jsx's fetchClientStatus()
        MvcResult statusResult = mockMvc.perform(get("/api/queue/" + clientId))
                .andExpect(status().isOk())
                .andReturn();

        JsonNode statusBody = objectMapper.readTree(statusResult.getResponse().getContentAsString());
        assertThat(statusBody.get("client").get("name").asText()).isEqualTo("Alice");
        assertThat(statusBody.get("peopleAhead").asLong()).isEqualTo(0);
        assertThat(statusBody.get("estimatedWait").asText()).isEqualTo("0 min");

        // 3) Confirm - public, no token - matches ClientQueuePage.jsx's handleConfirm()
        mockMvc.perform(patch("/api/queue/" + clientId + "/status")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"confirmed\"}"))
                .andExpect(status().isOk())
                .andExpect(org.springframework.test.web.servlet.result.MockMvcResultMatchers
                        .jsonPath("$.client.status").value("confirmed"))
                .andExpect(org.springframework.test.web.servlet.result.MockMvcResultMatchers
                        .jsonPath("$.message").value("Appointment confirmed"));
    }

    @Test
    void unknownClientId_returns404WithErrorBody() throws Exception {
        mockMvc.perform(get("/api/queue/999999"))
                .andExpect(status().isNotFound())
                .andExpect(org.springframework.test.web.servlet.result.MockMvcResultMatchers
                        .jsonPath("$.error").value("Client not found"));
    }

    @Test
    void adminRoutes_rejectAnonymousAndNonAdmin() throws Exception {
        // No token at all -> 401, matches verifyToken's "No token provided"
        mockMvc.perform(get("/api/admin/barbers"))
                .andExpect(status().isUnauthorized())
                .andExpect(org.springframework.test.web.servlet.result.MockMvcResultMatchers
                        .jsonPath("$.error").value("No token provided"));

        // A valid client token, but wrong role -> 403, matches "Admin access required"
        MvcResult registerResult = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"client1@test.com\",\"password\":\"pw123456\"}"))
                .andExpect(status().isCreated())
                .andReturn();
        JsonNode registerBody = objectMapper.readTree(registerResult.getResponse().getContentAsString());
        String token = registerBody.get("token").asText();

        mockMvc.perform(get("/api/admin/barbers").header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden())
                .andExpect(org.springframework.test.web.servlet.result.MockMvcResultMatchers
                        .jsonPath("$.error").value("Admin access required"));
    }

    @Test
    void adminCanCreateAndListBarbers_withNestedUsersObject() throws Exception {
        // Bootstrap an admin the same way the Express seed/register flow would
        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"admin1@test.com\",\"password\":\"pw123456\",\"role\":\"admin\"}"));

        MvcResult loginResult = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"admin1@test.com\",\"password\":\"pw123456\"}"))
                .andExpect(status().isOk())
                .andReturn();
        String adminToken = objectMapper.readTree(loginResult.getResponse().getContentAsString()).get("token").asText();

        mockMvc.perform(post("/api/admin/barbers")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"barber1@test.com\",\"password\":\"pw123456\",\"name\":\"Bob\",\"phone\":\"+1999\"}"))
                .andExpect(status().isCreated())
                .andExpect(org.springframework.test.web.servlet.result.MockMvcResultMatchers
                        .jsonPath("$.barber.status").value("offline"));

        // GET /api/admin/barbers must return a raw array with a nested "users" object,
        // exactly what AdminDashboard.jsx reads via barber.users?.email / barber.users?.phone
        MvcResult listResult = mockMvc.perform(get("/api/admin/barbers")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andReturn();

        JsonNode list = objectMapper.readTree(listResult.getResponse().getContentAsString());
        assertThat(list.isArray()).isTrue();
        assertThat(list.get(0).get("name").asText()).isEqualTo("Bob");
        assertThat(list.get(0).get("users").get("email").asText()).isEqualTo("barber1@test.com");
        assertThat(list.get(0).get("users").get("phone").asText()).isEqualTo("+1999");
    }
}

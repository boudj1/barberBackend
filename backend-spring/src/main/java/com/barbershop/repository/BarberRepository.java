package com.barbershop.repository;

import com.barbershop.entity.Barber;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface BarberRepository extends JpaRepository<Barber, Long> {

    // Equivalent of supabase .select('*, users(name, email, phone)') - eager-fetch
    // the linked user in one query instead of N+1 lazy loads.
    @EntityGraph(attributePaths = "user")
    List<Barber> findAll();
}

package com.barbershop.entity;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

/**
 * Mirrors the Postgres CHECK constraint on barbers.status:
 * ('available', 'busy', 'break', 'offline'). "break" is a Java keyword, so the
 * enum constant is BREAK and mapped to/from the DB/JSON value explicitly.
 */
public enum BarberStatus {
    available("available"),
    busy("busy"),
    BREAK("break"),
    offline("offline");

    private final String value;

    BarberStatus(String value) {
        this.value = value;
    }

    @JsonValue
    public String getValue() {
        return value;
    }

    @JsonCreator
    public static BarberStatus fromValue(String value) {
        for (BarberStatus status : values()) {
            if (status.value.equals(value)) {
                return status;
            }
        }
        throw new IllegalArgumentException("Unknown barber status: " + value);
    }
}

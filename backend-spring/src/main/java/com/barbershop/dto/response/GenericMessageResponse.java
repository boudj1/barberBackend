package com.barbershop.dto.response;

import lombok.Getter;

@Getter
public class GenericMessageResponse {
    private final boolean success = true;
    private final String message;

    public GenericMessageResponse(String message) {
        this.message = message;
    }
}

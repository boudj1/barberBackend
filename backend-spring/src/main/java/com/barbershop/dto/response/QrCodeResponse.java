package com.barbershop.dto.response;

import lombok.Getter;

import java.time.Instant;

@Getter
public class QrCodeResponse {
    private final boolean success = true;
    private final String qrId;
    private final String qrUrl;
    private final String qrCode;
    private final Instant timestamp;

    public QrCodeResponse(String qrId, String qrUrl, String qrCode, Instant timestamp) {
        this.qrId = qrId;
        this.qrUrl = qrUrl;
        this.qrCode = qrCode;
        this.timestamp = timestamp;
    }
}

package com.me.backend.api.dto;

import java.time.LocalDateTime;
import java.util.UUID;

public record IngestionAcceptedResponse(
        UUID batchId,
        String status,
        String message,
        LocalDateTime acceptedAt
) {
    public static IngestionAcceptedResponse of(UUID batchId, int fileCount) {
        return new IngestionAcceptedResponse(
                batchId,
                "ACCEPTED",
                "Se recibieron " + fileCount + " archivo(s) para procesamiento asíncrono.",
                LocalDateTime.now()
        );
    }
}

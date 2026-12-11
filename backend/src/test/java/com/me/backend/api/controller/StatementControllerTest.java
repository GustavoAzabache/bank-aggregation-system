package com.me.backend.api.controller;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.nio.charset.StandardCharsets;
import java.time.Duration;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webtestclient.autoconfigure.AutoConfigureWebTestClient;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.MediaType;
import org.springframework.http.client.MultipartBodyBuilder;
import org.springframework.test.web.reactive.server.WebTestClient;
import org.springframework.web.reactive.function.BodyInserters;

import com.me.backend.persistence.repository.TransactionRepository;

@SpringBootTest
@AutoConfigureWebTestClient
class StatementControllerTest {

    @Autowired
    private WebTestClient webTestClient;

    @Autowired
    private TransactionRepository repository;

    @BeforeEach
    void cleanDatabase() {
        repository.deleteAll().block();
    }

    @Test
    void shouldReturn202AcceptedAndProcessFileAsynchronously() throws InterruptedException {
        String bcpJson = """
                {
                  "entidad": "BCP",
                  "numero_cuenta": "191-98765432-0-11",
                  "moneda": "SOLES",
                  "movimientos": [
                    {
                      "codigo_operacion": "OP-777",
                      "fecha_hora": "2026-11-20T11:30:00",
                      "glosa": "TRANSFERENCIA RECIBIDA",
                      "monto": 3800.00,
                      "tipo_movimiento": "ABONO",
                      "canal": "APP"
                    }
                  ]
                }
                """;

        MultipartBodyBuilder bodyBuilder = new MultipartBodyBuilder();
        bodyBuilder.part("files", new ByteArrayResource(bcpJson.getBytes(StandardCharsets.UTF_8)) {
            @Override
            public String getFilename() {
                return "extracto_bcp.json";
            }
        }).contentType(MediaType.APPLICATION_JSON);

        // 1. Verificamos que el endpoint responda inmediatamente 202 Accepted
        webTestClient.post()
                .uri("/api/v1/statements/upload")
                .contentType(MediaType.MULTIPART_FORM_DATA)
                .body(BodyInserters.fromMultipartData(bodyBuilder.build()))
                .exchange()
                .expectStatus().isAccepted()
                .expectBody()
                .jsonPath("$.batchId").isNotEmpty()
                .jsonPath("$.status").isEqualTo("ACCEPTED");

        // 2. Esperamos brevemente a que el worker reactivo termine en segundo plano
        Thread.sleep(Duration.ofMillis(500));

        // 3. Confirmamos que el registro llegó a PostgreSQL
        Long savedCount = repository.count().block();
        assertEquals(1L, savedCount);
    }
}
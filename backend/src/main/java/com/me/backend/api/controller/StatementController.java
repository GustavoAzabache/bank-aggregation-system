package com.me.backend.api.controller;

import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.core.io.buffer.DataBufferUtils;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.http.codec.multipart.FilePart;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;

import com.me.backend.api.dto.IngestionAcceptedResponse;
import com.me.backend.ingestion.ReactiveIngestionWorker;
import com.me.backend.persistence.entity.TransactionEntity;
import com.me.backend.persistence.repository.TransactionRepository;

import lombok.RequiredArgsConstructor;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

@RequiredArgsConstructor
@RestController
@RequestMapping("/api/v1/statements")
public class StatementController {

    private final ReactiveIngestionWorker ingestionWorker;
    private final TransactionRepository repository;

    @GetMapping
    public Mono<ResponseEntity<List<TransactionEntity>>> listTransactions() {
        return repository.findAllByOrderByTransactionDateDesc()
                .collectList()
                .map(ResponseEntity::ok);
    }

    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public Mono<ResponseEntity<IngestionAcceptedResponse>> uploadStatements(
            @RequestPart("files") Flux<FilePart> files
    ) {
        UUID batchId = UUID.randomUUID();

        return files
                .flatMap(filePart -> {
                    String filename = filePart.filename();
                    String contentType = filePart.headers().getContentType() != null
                                        ? filePart.headers().getContentType().toString()
                                        : "application/octet-stream";

                    // Unimos el buffer antes de responder el HTTP para que Netty no borre el temp file
                    return DataBufferUtils.join(filePart.content())
                        .doOnNext(joinedBuffer -> ingestionWorker.enqueue(
                            new ReactiveIngestionWorker.FileIngestionTask(
                                batchId,
                                filename,
                                contentType,
                                Flux.just(joinedBuffer)
                            )
                        ));
                })
                .count()
                .map(fileCount -> ResponseEntity
                        .status(HttpStatus.ACCEPTED)
                        .body(IngestionAcceptedResponse.of(batchId, fileCount.intValue()))
                );
    }

    @GetMapping("/status/{batchId}")
    public Mono<ResponseEntity<Map<String, String>>> getBatchStatus(@PathVariable UUID batchId) {
        return Mono.just(
            ResponseEntity.ok(Map.of(
                "batchId", batchId.toString(),
                "status", ingestionWorker.getStatus(batchId)
            ))
        );
    }
}
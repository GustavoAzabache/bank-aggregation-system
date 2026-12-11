package com.me.backend.ingestion;

import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

import org.springframework.core.io.buffer.DataBuffer;
import org.springframework.stereotype.Component;

import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Sinks;

@Slf4j
@Component
@RequiredArgsConstructor
public class ReactiveIngestionWorker {

    private final StatementIngestionService ingestionService;

    // Cola reactiva thread-safe para procesar archivos en segundo plano
    private final Sinks.Many<FileIngestionTask> taskSink = Sinks.many().unicast().onBackpressureBuffer();
    private final Map<UUID, String> batchStatuses = new ConcurrentHashMap<>();

    public record FileIngestionTask(UUID batchId, String filename, String contentType, Flux<DataBuffer> content) {}

    @PostConstruct
    public void startWorker() {
        taskSink.asFlux()
                .flatMap(task -> ingestionService.ingestStatement(task.filename(), task.contentType(), task.content())
                            .doOnSuccess(count -> {
                                log.info("[Batch {}] Archivo '{}' procesado: {} transacciones guardadas.",
                                        task.batchId(), task.filename(), count);
                                batchStatuses.put(task.batchId(), "COMPLETED (" + count + " registros)");
                            })
                            .doOnError(err -> {
                                log.error("[Batch {}] Error procesando '{}': {}",
                                        task.batchId(), task.filename(), err.getMessage());
                                batchStatuses.put(task.batchId(), "FAILED: " + err.getMessage());
                            })
                            .onErrorResume(err -> reactor.core.publisher.Mono.empty()), // Evita que un archivo corrupto tumbe el worker
                            3 // Concurrencia máxima: procesa hasta 3 archivos en paralelo
                )
                .subscribe();
    }

    public void enqueue(FileIngestionTask task) {
        batchStatuses.put(task.batchId(), "PROCESSING");
        taskSink.tryEmitNext(task);
    }

    public String getStatus(UUID batchId) {
        return batchStatuses.getOrDefault(batchId, "NOT_FOUND");
    }
}
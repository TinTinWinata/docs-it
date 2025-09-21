# Core Workflows

## Document Recording and Generation Workflow

```mermaid
sequenceDiagram
    participant U as User
    participant CE as Chrome Extension
    participant AG as API Gateway
    participant DS as Document Service
    participant RQ as RabbitMQ
    participant WG as Worker Service
    participant DB as MongoDB
    participant S3 as AWS S3

    U->>CE: Start recording
    CE->>CE: Capture user interactions
    CE->>CE: Take screenshots
    CE->>CE: Stop recording

    U->>CE: Generate document
    CE->>AG: POST /api/v1/documents
    AG->>AG: Authenticate user
    AG->>DS: Forward document data
    DS->>DB: Save document metadata
    DS->>S3: Upload screenshots
    DS->>RQ: Queue generation job
    DS-->>AG: Document created
    AG-->>CE: Document ID

    RQ->>WG: Process generation job
    WG->>DB: Load document data
    WG->>S3: Process screenshots
    WG->>WG: Generate document
    WG->>DB: Update document status
    WG->>RQ: Job completed

    U->>CE: View document
    CE->>AG: GET /api/v1/documents/{id}
    AG->>DS: Fetch document
    DS->>DB: Load document
    DS-->>AG: Document data
    AG-->>CE: Document response
    CE-->>U: Display document
```

## Export Workflow

```mermaid
sequenceDiagram
    participant U as User
    participant WD as Web Dashboard
    participant AG as API Gateway
    participant DS as Document Service
    participant RQ as RabbitMQ
    participant WS as Worker Service
    participant S3 as AWS S3

    U->>WD: Request export (PDF/Word)
    WD->>AG: POST /api/v1/documents/{id}/export
    AG->>DS: Create export job
    DS->>RQ: Queue export job
    DS-->>AG: Job queued
    AG-->>WD: Job ID

    RQ->>WS: Process export job
    WS->>DS: Load document data
    WS->>S3: Load screenshots
    WS->>WS: Generate export file
    WS->>S3: Upload export file
    WS->>DS: Update document with export link
    DS->>DB: Save export metadata

    U->>WD: Check export status
    WD->>AG: GET /api/v1/jobs/{jobId}
    AG->>DS: Check job status
    DS-->>AG: Job status
    AG-->>WD: Status response
    WD-->>U: Show status/result
```

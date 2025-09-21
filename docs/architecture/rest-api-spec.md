# REST API Spec

```yaml
openapi: 3.0.0
info:
  title: docs-it API
  version: 1.0.0
  description: API for docs-it browser documentation automation platform
servers:
  - url: https://api.docs-it.com/v1
    description: Production API
  - url: https://staging-api.docs-it.com/v1
    description: Staging API

paths:
  /auth/register:
    post:
      summary: Register new user
      tags:
        - Authentication
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              properties:
                email:
                  type: string
                  format: email
                password:
                  type: string
                  minLength: 8
      responses:
        '201':
          description: User registered successfully
        '400':
          description: Invalid input
        '409':
          description: User already exists

  /auth/login:
    post:
      summary: User login
      tags:
        - Authentication
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              properties:
                email:
                  type: string
                  format: email
                password:
                  type: string
      responses:
        '200':
          description: Login successful
          content:
            application/json:
              schema:
                type: object
                properties:
                  token:
                    type: string
                  refreshToken:
                    type: string
                  user:
                    $ref: '#/components/schemas/User'
        '401':
          description: Invalid credentials

  /documents:
    post:
      summary: Create new document
      tags:
        - Documents
      security:
        - bearerAuth: []
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              properties:
                title:
                  type: string
                steps:
                  type: array
                  items:
                    $ref: '#/components/schemas/Step'
                screenshots:
                  type: array
                  items:
                    $ref: '#/components/schemas/Screenshot'
      responses:
        '201':
          description: Document created
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Document'
        '400':
          description: Invalid input
        '401':
          description: Unauthorized
        '403':
          description: Usage limit exceeded

    get:
      summary: Get user documents
      tags:
        - Documents
      security:
        - bearerAuth: []
      parameters:
        - name: page
          in: query
          schema:
            type: integer
            default: 1
        - name: limit
          in: query
          schema:
            type: integer
            default: 20
        - name: search
          in: query
          schema:
            type: string
      responses:
        '200':
          description: Documents retrieved
          content:
            application/json:
              schema:
                type: object
                properties:
                  documents:
                    type: array
                    items:
                      $ref: '#/components/schemas/Document'
                  pagination:
                    $ref: '#/components/schemas/Pagination'

  /documents/{id}:
    get:
      summary: Get document by ID
      tags:
        - Documents
      security:
        - bearerAuth: []
      parameters:
        - name: id
          in: path
          required: true
          schema:
            type: string
      responses:
        '200':
          description: Document retrieved
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Document'
        '404':
          description: Document not found

    put:
      summary: Update document
      tags:
        - Documents
      security:
        - bearerAuth: []
      parameters:
        - name: id
          in: path
          required: true
          schema:
            type: string
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/DocumentUpdate'
      responses:
        '200':
          description: Document updated
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Document'
        '404':
          description: Document not found

    delete:
      summary: Delete document
      tags:
        - Documents
      security:
        - bearerAuth: []
      parameters:
        - name: id
          in: path
          required: true
          schema:
            type: string
      responses:
        '204':
          description: Document deleted
        '404':
          description: Document not found

  /documents/{id}/export:
    post:
      summary: Export document
      tags:
        - Documents
      security:
        - bearerAuth: []
      parameters:
        - name: id
          in: path
          required: true
          schema:
            type: string
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              properties:
                format:
                  type: string
                  enum: [pdf, docx, html]
      responses:
        '202':
          description: Export job queued
          content:
            application/json:
              schema:
                type: object
                properties:
                  jobId:
                    type: string
                  status:
                    type: string
                    enum: [queued, processing]

  /users/me:
    get:
      summary: Get current user profile
      tags:
        - Users
      security:
        - bearerAuth: []
      responses:
        '200':
          description: User profile retrieved
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/UserProfile'

  /users/me/subscription:
    get:
      summary: Get user subscription
      tags:
        - Users
      security:
        - bearerAuth: []
      responses:
        '200':
          description: Subscription retrieved
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Subscription'

  /users/me/usage:
    get:
      summary: Get user usage statistics
      tags:
        - Users
      security:
        - bearerAuth: []
      responses:
        '200':
          description: Usage retrieved
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Usage'

components:
  securitySchemes:
    bearerAuth:
      type: http
      scheme: bearer
      bearerFormat: JWT

  schemas:
    User:
      type: object
      properties:
        id:
          type: string
        email:
          type: string
          format: email
        createdAt:
          type: string
          format: date-time
        updatedAt:
          type: string
          format: date-time

    UserProfile:
      allOf:
        - $ref: '#/components/schemas/User'
        - type: object
          properties:
            subscription:
              $ref: '#/components/schemas/Subscription'
            usage:
              $ref: '#/components/schemas/Usage'

    Subscription:
      type: object
      properties:
        id:
          type: string
        plan:
          type: string
          enum: [free, pro]
        status:
          type: string
        currentPeriodEnd:
          type: string
          format: date-time

    Usage:
      type: object
      properties:
        documentsCreated:
          type: integer
        currentPeriodUsage:
          type: integer
        lastResetDate:
          type: string
          format: date-time

    Document:
      type: object
      properties:
        id:
          type: string
        title:
          type: string
        steps:
          type: array
          items:
            $ref: '#/components/schemas/Step'
        screenshots:
          type: array
          items:
            $ref: '#/components/schemas/Screenshot'
        createdAt:
          type: string
          format: date-time
        updatedAt:
          type: string
          format: date-time

    DocumentUpdate:
      type: object
      properties:
        title:
          type: string
        steps:
          type: array
          items:
            $ref: '#/components/schemas/Step'

    Step:
      type: object
      properties:
        id:
          type: string
        sequence:
          type: integer
        action:
          type: string
        description:
          type: string
        screenshotId:
          type: string

    Screenshot:
      type: object
      properties:
        id:
          type: string
        url:
          type: string
          format: uri
        width:
          type: integer
        height:
          type: integer
        filename:
          type: string

    Pagination:
      type: object
      properties:
        page:
          type: integer
        limit:
          type: integer
        total:
          type: integer
        totalPages:
          type: integer
```

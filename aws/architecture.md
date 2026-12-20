# AWS architecture (planned)

1. Browser uploads a recording to the FastAPI API.
2. API stores the original audio in Amazon S3.
3. Amazon Transcribe processes the audio asynchronously.
4. A Strands Agent turns the transcript into structured recipe data.
5. Validation keeps original statements separate from AI suggestions and flags unknown quantities/cues.
6. DynamoDB stores the approved recipe; S3 retains the source recording.
7. API Gateway + Lambda expose the backend; Amplify hosts the React frontend.

This is a target architecture, not a deployed integration in the starter ZIP.

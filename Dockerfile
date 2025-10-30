FROM diygod/rsshub:latest

USER root

# Copier la route
COPY routes/techcrunch /app/lib/routes/techcrunch/

# Permissions
RUN chown -R node:node /app/lib/routes/techcrunch

USER node

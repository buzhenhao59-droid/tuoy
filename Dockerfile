## Multi-purpose backend image (default: tuoyue-erp/backend)
## Build:
##   docker build --build-arg BACKEND_PATH=tuoyue-erp/backend -t tuoyue-backend .
##
## Run (dev-style):
##   docker run --rm -p 8010:8010 -e PORT=8010 tuoyue-backend

ARG PYTHON_VERSION=3.12
ARG BACKEND_PATH=tuoyue-erp/backend

FROM python:${PYTHON_VERSION}-slim AS builder
ARG BACKEND_PATH

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1 \
    PIP_NO_CACHE_DIR=1 \
    VENV_PATH=/opt/venv

WORKDIR /build

RUN python -m venv "${VENV_PATH}" \
    && "${VENV_PATH}/bin/pip" install --upgrade pip setuptools wheel

COPY "${BACKEND_PATH}/requirements.txt" /build/requirements.txt
RUN "${VENV_PATH}/bin/pip" install -r /build/requirements.txt


FROM python:${PYTHON_VERSION}-slim AS runtime
ARG BACKEND_PATH

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    VENV_PATH=/opt/venv \
    PATH=/opt/venv/bin:$PATH \
    PORT=8010 \
    DJANGO_DEBUG=true \
    DJANGO_ALLOWED_HOSTS=*

WORKDIR /app

RUN addgroup --system app \
    && adduser --system --ingroup app --home /home/app app \
    && mkdir -p /app \
    && chown -R app:app /app

COPY --from=builder /opt/venv /opt/venv
COPY . /app

WORKDIR /app/${BACKEND_PATH}

USER app

EXPOSE 8010

CMD ["python", "manage.py", "runserver"]

FROM debian:bullseye-slim

LABEL maintainer="NGINX Docker Maintainers <docker-maint@nginx.com>"

# Usar usuarios del sistema
# RUN groupadd -r testing && useradd -r -g testing testing

# USER testing

# Bloquear usuario raíz - changin shell
# RUN chsh -s /usr/sbin/nologin root
# RUN echo "root:pass" | chpasswd

# docker run -it -u testing nginx-noroot
# Otra opcion es docker run -u 999 -it --rm nginx-test-v2 /bin/bash

ENV NGINX_VERSION   1.23.0
ENV NJS_VERSION     0.7.5
ENV PKG_RELEASE     1~bullseye

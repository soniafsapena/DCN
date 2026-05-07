FROM ubuntu:latest

RUN apt-get update && apt-get install -y sudo

RUN groupadd -r testing && useradd -r -g testing testing

RUN usermod -aG sudo testing

USER testing

# docker build -t ubuntu_clase .
# docker run --security-opt=no-new-privileges -it ubuntu_clase
# sudo su

CMD ["/bin/bash"]
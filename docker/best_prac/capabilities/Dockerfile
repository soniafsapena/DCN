FROM ubuntu:latest

RUN apt-get update && apt-get install -y iproute2

# docker build -t capabilities .
# docker run --cap-drop=NET_ADMIN --rm -it capabilities /bin/bash
# ip link set eth0 down

# docker run --cap-drop all --cap-add NET_ADMIN

CMD ["/bin/bash"]

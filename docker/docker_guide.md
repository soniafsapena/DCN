# Guía Docker

## Tabla de contenidos

- [Enlaces](#enlaces)
- [Comandos más comunes](#comandos-más-comunes)
    - [Uso de Tags para descargar distintas versiones](#uso-de-tags-para-descargar-distintas-versiones)
    - [Lanzar contenedor basado en imagen](#lanzar-contenedor-basado-en-imagen)
    - [Ejecutar Contenedor](#ejecutar-contenedor)
    - [Detener contenedor](#detener-contenedor)
    - [Logs de un contenedor](#logs-de-un-contenedor)
    - [Ejecutar un comando en un contenedor en ejecución](#ejecutar-un-comando-en-un-contenedor-en-ejecución)
    - [Manejar varios contenedores en un sólo comando](#manejar-varios-contenedores-en-un-sólo-comando)
- [Desarrollo de una aplicación con Docker](#desarrollo-de-una-aplicación-web-con-docker)
    - [Crear archivo Dockerfile](#crear-archivo-dockerfile)
    - [Construir el contenedor a partir del Dockerfile](#construir-el-contenedor-a-partir-del-dockerfile)
    - [Lanzar la aplicación a partir del contenedor](#lanzar-la-aplicación-a-partir-del-contenedor)
    - [Persistencia de datos sobre el contenedor](#persistencia-de-datos-sobre-el-contenedor)
    - [Creación de red Docker para que ambos estén en la misma red](#creación-de-red-docker-para-que-ambos-estén-en-la-misma-red)
- [Docker Compose](#docker-compose)
    - [Cómo ejecutar `docker compose`](#cómo-ejecutar-docker-compose)
    - [Borrar todo lo ejecutado con `docker compose`](#borrar-todo-lo-ejecutado-con-docker-compose)

---

## Enlaces
 - Web oficial: https://www.docker.com/
 - Repositorio Docker Hub: https://hub.docker.com/

## Comandos más comunes

- `$ docker run` - Este comando crea y ejecuta un contenedor a partir de una imagen. Si la imagen no está presente localmente, se descargará antes de ejecutar el contenedor.
- `$ docker pull` - Este comando descarga una imagen de un repositorio pero no la ejecuta. Útil para pre-descargar imágenes que se usarán más adelante.
- `$ docker images | head` - Este comando muestra todas las imágenes descargadas en el sistema. (`head` sólo muestra las primeras).
- `$ docker ps` - Muestra los contenedores en ejecución actualmente en el sistema.
- `$ docker ps -a` - Muestra todos los contenedores, incluidos los que se ejecutaron anteriormente pero que ahora están detenidos. Es posible que algunos contenedores eliminados no se muestren debido al *garbage collector*.

### Uso de Tags para descargar distintas versiones

`$ docker pull alpine:latest`: Este comando descarga la última versión etiquetada de la imagen Alpine Linux. La etiqueta "latest" se refiere siempre a la última versión disponible. Es importante tener en cuenta que, si no se especifica una etiqueta, Docker por defecto intentará descargar la etiqueta "latest".

`$ docker pull alpine:3.16.0`: Este comando descarga una versión específica de la imagen Alpine Linux, en este caso, la versión 3.16.0. Específicamente seleccionar una versión garantiza la consistencia en entornos de desarrollo o producción.

Para verificar que las imágenes se han descargado correctamente, se puede usar el comando docker images, que mostrará una lista de todas las imágenes descargadas en el sistema. Ejecutar este comando después de los pasos anteriores debería mostrar la imagen Alpine Linux, ya sea con la etiqueta "latest" o "3.16.0", según el comando que se haya ejecutado.

`$ docker images`

### Lanzar contenedor basado en imagen

En este caso se utiliza la imagen `alpine` y su versión `latest`.

`$ docker run -di alpine:latest`: Este comando lanza un contenedor basado en la imagen Alpine con la etiqueta "latest". Las opciones -di son para ejecutar el contenedor en segundo plano de manera interactiva. La opción -d indica que se desea ejecutar el contenedor en segundo plano, mientras que la opción -i indica que se desea mantener la entrada estándar abierta incluso si no está conectada. Esto es útil para contenedores interactivos como Alpine, que proporciona una shell interactiva.

Se puede indicar un nombre específico si se desea

`$ docker run -di --name nombre_ejemplo alpine:latest`: Este comando es similar al anterior, pero también especifica un nombre específico para el contenedor usando la opción --name. Esto es útil para identificar fácilmente los contenedores y realizar operaciones específicas en ellos más adelante.

*El nombre del contenedor puede ser propio si se usa* `--name nombre_propio`*. En caso contrario, el servicio Docker generará uno de forma automática.*

### Ejecutar contenedor

`$ docker start container_id`: Este comando se utiliza para iniciar un contenedor que ha sido detenido previamente. Se debe proporcionar el ID o el nombre del contenedor como argumento.

### Detener contenedor

`$ docker stop container_id`: Este comando se utiliza para detener un contenedor que está en ejecución. Se debe proporcionar el ID del contenedor como argumento.

`$ docker stop container_name`: Este comando se utiliza de manera similar al anterior, pero en lugar de proporcionar el ID del contenedor, se proporciona el nombre del contenedor

### Logs de un contenedor

`$ docker logs container_id`: Muestra los registros de un contenedor específico identificado por su ID. Útil para la depuración y el análisis de eventos pasados en el contenedor

`$ docker logs container_name`: Similar al comando anterior, pero en lugar de usar el ID del contenedor, utiliza el nombre asignado al contenedor.

`$ docker logs -f container_id`: Muestra los logs de un contenedor específico y sigue el flujo de los logs en tiempo real. La opción -f o --follow permite ver continuamente los nuevos registros que se generan mientras el contenedor está en ejecución. Útil para monitorear el estado y la actividad del contenedor en tiempo real. 

### Ejecutar un comando en un contenedor en ejecución

`$ docker exec`: *Diferente a* `docker run` *porque ejecuta un comando dentro de un contenedor que ya está corriendo.*

`$ docker exec -it container_id sh`: Este comando se utiliza para ejecutar un comando dentro de un contenedor que ya está en ejecución. En este ejemplo, -it indica que se desea iniciar una sesión interactiva (-i para mantener abierta la entrada estándar) y se conectará a una terminal (-t para asignar un pseudo-TTY). Luego, container_id especifica el ID del contenedor en el cual se ejecutará el comando, y sh es el comando que se ejecutará dentro del contenedor (en este caso, abre una shell sh).

### Manejar varios contenedores en un sólo comando

`$ docker stop id_1 id_2`: Este comando permite detener múltiples contenedores al mismo tiempo. Simplemente proporciona una lista de identificadores o nombres de contenedores separados por espacios.

---

## Desarrollo de una aplicación web con Docker

Aplicación basada en node.

### Crear archivo Dockerfile

Dentro del directorio de la aplicación.

- `FROM` - Indica qué imagen base se utilizará para construir la nueva imagen del contenedor y opcionalmente su versión. Es recomendable especificar la versión para garantizar la reproducibilidad de la imagen. Se recomienda el uso de imágenes basadas en Alpine para reducir el tamaño y el overhead. 
- `WORKDIR` - Declara la ruta dentro del contenedor en la que se va a trabajar. Si la ruta no existe, se creará automáticamente. Esto establece el directorio de trabajo para cualquier comando RUN, CMD, ENTRYPOINT, COPY y ADD que se ejecute en el contenedor.
- `COPY` - Copia archivos desde el sistema de archivos del host (la máquina local donde se ejecuta Docker) al sistema de archivos del contenedor en una ruta específica. La sintaxis es COPY <origen> <destino>. Por ejemplo, COPY . . copia todos los archivos y carpetas del directorio de trabajo local al directorio de trabajo del contenedor.
- `RUN` - Ejecuta comandos en el contenedor durante el proceso de construcción de la imagen. Se utiliza para instalar dependencias, configurar el entorno, y realizar cualquier otra tarea necesaria para preparar el entorno de ejecución del contenedor.
- `CMD` - Especifica el comando predeterminado que se ejecutará cuando se inicie un contenedor a partir de la imagen. Este comando puede ser anulado por cualquier comando especificado en el momento de ejecutar el contenedor. Si se especifica más de un comando CMD, solo el último tendrá efecto.
- `ENTRYPOINT` - Define un comando que se ejecutará siempre que se inicie un contenedor a partir de la imagen. Se pueden pasar argumentos a este comando cuando se inicie el contenedor. Si se especifica más de un comando ENTRYPOINT, solo el último tendrá efecto. Por ejemplo: `docker run argumento`.

### Construir el contenedor a partir del Dockerfile

`$ docker build - t nombre_a_elegir .`: Este comando se utiliza para construir una imagen de contenedor Docker a partir de un Dockerfile ubicado en el directorio actual (.). La opción -t permite asignar un nombre o etiqueta a la imagen que se está construyendo.

Esto construirá la imagen utilizando el Dockerfile presente en el directorio actual y le asignará el nombre nombre_a_elegir. Este nombre puede ser luego utilizado para referirse a la imagen de forma más legible en lugar de utilizar el ID del contenedor.

### Lanzar la aplicación a partir del contenedor

`$ docker run -p 49160:8080 -d node-web-app`: Este comando se utiliza para ejecutar una instancia del contenedor creado a partir de la imagen node-web-app. La opción -p o --publish se utiliza para mapear el puerto del contenedor (8080 en este caso) al puerto del host (49160 en este caso). El flag -d indica que el contenedor se ejecutará en segundo plano. Por ejemplo:

Comprobaciones:
- `$ docker ps`: Muestra una lista de contenedores en ejecución. Esto se utiliza para verificar que el contenedor node-web-app se está ejecutando y para obtener información sobre él, como su ID.
- `$ docker logs node-web-app`: Muestra los logs de salida del contenedor node-web-app, lo que puede ser útil para depurar problemas si la aplicación no se está ejecutando como se esperaba.
- `$ curl -i localhost:49160`: Realiza una solicitud HTTP a la aplicación ejecutándose dentro del contenedor, lo que permite verificar si la aplicación está respondiendo correctamente. La opción -i de curl muestra los encabezados de la respuesta HTTP, lo que puede ser útil para verificar la conexión y la respuesta del servidor.


### Persistencia de datos sobre el contenedor

Por defecto, todos los cambios que se realicen dentro de un contenedor, se perderán al detenerlo.

Para mantener los cambios:

`$ docker run -v ruta_host:ruta_contenedor nombre_imagen`

La compartición de archivos es bidireccional:
- Si se modifica en el host, se modifica en el contenedor.
- Si se modifica en el contenedor, se modifica en el host.

Aunque el `ID` del contenedor sea distinto, el almacenamiento será persistente.

Combinando con lo anterior:

`$ docker run -d -v /home/alberto/cloud/docker_app/:/usr/src/app -p 3000:3000 mi-proyecto`

Si se modifica la imagen y se lanza de nuevo el contenedor, la actualización de la modificación sucede de forma inmediata.

Esto es muy útil cuando se usan bases de datos sobre Docker.

Una vez hechos todos los cambios se puede generar una nueva imagen.

`$ docker build . -t node-web-app_v2`

Varios pasos utilizarán la cache porque Docker reconoce dónde se han realizado los cambios.

### Creación de red Docker para que ambos estén en la misma red

Normalmente, para la ejecución de una aplicación se utilizan varios contenedores a la vez. Puede ser que un contenedor ejecute la aplicación web y otro la base de datos. Estos contenedores deben interactuar entre ellos.

Ejemplo: `mysql` y aplicación web.

Para crer una red en Docker:

`$ docker network create nombre_red`

Además del nombre para identificar a la red, se puede crear un alias para identificar la red. Este alias permite buscar la IP de este contenedor dentro de la red. Asegura que siempre se apunta al mismo contenedor y no afecta que la IP se modifique por cualquier motivo.

`$ docker run -d --network nombre_a_elegir --network-alias mi_nombre nombre_imagen`

## Docker Compose

Para evitar tener que recordar todos los elementos que hay que introducir en los comandos, se creó `docker-compose`.

En este caso el archivo a modificar es `docker-compose.yaml`, pero previamente es necesario instalar docker-compose si no ha sido instalado previamente.

Tiene dos secciones relevantes:
- `version` - La versión de la sintaxis de lo que se está incluyendo en el archivo `yaml`.
- `services` - Se declaran los servicios que se van a ejecutar.

Esto permite ejecutar varios contenedores con un sólo archivo y automáticamente en la misma red.

Automáticamente, `docker-compose` crea una nueva red cada vez que se crea un archivo `docker-compose.yaml` donde se incluirán todos los contenedores en la misma red.

### Cómo ejecutar `docker compose`

`$ docker compose up -d`

 - `up -d` Levanta todos los servicios en segundo plano.

Se puede ejecutar las veces que se desee porque si hay algo ejecutándose no se realizará ninguna acción, pero si un servicio se ha caído, al ejecutar de nuevo el comando se levantará.

### Borrar todo lo ejecutado con `docker compose`

`$ docker compose down`

Borrará todo el contenido y la red, pero los datos persistirán si se comparte un volumen.
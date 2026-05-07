# Guía Kubernetes

## Tabla de contenidos

- [Enlaces](#enlaces)
- [Motivos para usar Kubernetes](#motivos-para-usar-kubernetes)
- [Requisitos](#requisitos)
- [Definiciones](#definiciones)
- [Minikube](#minikube)
    - [Añadir nodos en cluster Kubernetes](#añadir-nodos-en-cluster-kubernetes)
    - [Listar nodos del cluster](#listar-nodos-del-cluster)
- [`kubectl`](#kubectl)
    - [Listar comandos `kubectl`](#listar-comandos-kubectl)
    - [Comandos más utilizados](#comandos-más-utilizados)
    - [Mostrar los contextos del archivo de configuración](#mostrar-los-contextos-del-archivo-de-configuración)
- [Manifiestos de Kubernetes](#manifiestos-de-kubernetes)
    - [Manifiesto para pod simple](#manifiesto-para-pod-simple)
    - [Aplicar manifiesto de Kubernetes](#aplicar-manifiesto-de-kubernetes)
    - [Ejecutar comando en pod](#ejecutar-comando-en-pod)
    - [Borrar un pod sin mecanismo de reinicio](#borrar-un-pod-sin-mecanismo-de-reinicio)
    - [Opciones más comunes dentro del manifiesto de un pod](#opciones-más-comunes-dentro-del-manifiesto-de-un-pod)
- [Desplegar varios pods mediante `Deployment`](#desplegar-varios-pods-mediante-deployment)
- [Desplegar varios pods mediante `Daemonset`](#desplegar-varios-pods-mediante-daemonset)
- [Desplegar varios pods mediante `StatefulSet`](#desplegar-varios-pods-mediante-statefulset)
- [Networking Kubernetes (Avanzado)](#networking-kubernetes-avanzado)
- [Tipos de servicios](#tipos-de-servicios)
	- [ClusterIP](#clusterip)
	- [NodePort](#nodeport)
	- [Load Balancer](#load-balancer)
- [Otras opciones de interés](#otras-opciones-de-interés)
---

## Enlaces

- [minikube](https://minikube.sigs.k8s.io/docs/start/): Kubernetes para uso en local
- [`kubectl`](https://kubernetes.io/docs/tasks/tools/install-kubectl-linux/): Cliente de Kubernetes
- Libro recomendado: [Site Reliability Engineering](https://sre.google/sre-book/table-of-contents/)

## Motivos para usar Kubernetes

- Cuando se tienen 10-20 instancias con Docker Compose empieza a ser problemático porque docker-compose **no escala**.
- Es recomendable utilizar un servicio que maneje los contenedores. Kubernetes permite orquestar estos contenedores.

## Requisitos

- Instalar [`kubectl`](https://kubernetes.io/docs/tasks/tools/install-kubectl-linux/)
- Iniciar cluster de kubernetes: `$ minikube start`
- No es necesario usar kubernetes en un proveedor cloud para probar la mayoría de procesos descritos en este documento.

*Al añadir nodos con Minikube, es importante asegurarse de que los recursos del host sean suficientes para manejar múltiples nodos.*

*Los volúmenes y load balancers no se pueden probar con minikube*

Comprobar instalación: 

`$ kubectl version --short` 

`kubelet` - Servicio de Kubernetes que permite conectar todos los componentes de Kubernetes entre sí.

Al utilizar `minikube`, `kubectl` apunta directaente a `minikube`.

## Definiciones

*Contexto*: Es una combinación de la URL del servidor con las credenciales que se usan para conectarse a él.

*Nodo*: Recurso que ejecuta los contenedores.

*Pod*: Los Pods son las unidades de computación desplegables más pequeñas que se pueden crear y gestionar en Kubernetes. Un Pod es un grupo de uno o más contenedores (como contenedores Docker), con almacenamiento/red compartidos, y unas especificaciones de cómo ejecutar los contenedores.

*Namespace*: Un mecanismo para aislar recursos dentro de un clúster.

*Deployment*: Objeto de Kubernetes que gestiona una aplicación, asegurando que se ejecuta la cantidad deseada de réplicas de Pods.

*Service*: Objeto de Kubernetes que expone una aplicación que se ejecuta en un conjunto de Pods como un servicio de red estable.

`minikube` configura el archivo de configuración automáticamente. Este archivo de configuración se utiliza para conectar el clúster con `kubectl`.

---
## Minikube

### Añadir nodos en cluster Kubernetes

`$ minikube node add [nombre]`

### Listar nodos del cluster

`$ minikube node list`

## `kubectl`

### Listar comandos `kubectl`

`$ kubectl --help`

### Comandos más utilizados

- `get`: Para obtener recursos. Muy utilizado.
- `edit`: Para editar los recursos.
- `delete`: Para borrar recursos.
- `apply`: Aplicar un manifiesto de Kubernetes o configuraciones.
- `exec`: Para ejecutar un comando dentro de un contenedor (similar a Docker).
- `logs`: Para ver los logs de un contenedor.
- `cp`: Para copiar archivos desde y hacia un contenedor.
- `port-forward`: Para reenviar puertos y acceder a un contenedor desde un puerto local.
- `cordon`, `uncordon`, `drain`: Muy útiles a la hora de manejar nodos.
    - `cordon`: Marca un nodo como no elegible para recibir más pods.
    - `uncordon`: Marca un nodo como elegible para recibir pods.
    - `drain`: Evacúa todos los pods del nodo, moviéndolos a otros nodos disponibles.

*Los comandos cordon, uncordon y drain son esenciales para tareas de mantenimiento y actualización de nodos en producción.*

### Mostrar los contextos del archivo de configuración

`$ kubectl config get-contexts`

## Manifiestos de Kubernetes

`namespace`: División lógica del cluster de kubernetes. Permite separar la carga en el cluster. Permite separar la carga en el clúster, lo que facilita la gestión de recursos y la aplicación de políticas específicas.

Para mostrar los namespaces por defecto de cualquier clúster:

`$ kubectl get ns`

Aquellos namespaces que comienzan por `kube-* `están reservados para las herramientas de Kubernetes.

`pod`: Conjunto de contenedores. Generalmente, los pods ejecutan un solo contenedor, pero es posible ejecutar varios en un mismo pod.

Para mostrar los pods en el namespace `kube-system`:

`$ kubectl -n kube-system get pods`
- La opción `-n` se utiliza para indicar el `namespace`.
- Algunos pods tienen un hash en el nombre para diferenciarse unos de otros al haber varios iguales.
- En `READY` se muestra el número de contenedores en ejecución respecto del total.

Para ver más información de los pods: 

`$ kubectl -n kube-system get pods -o wide`

- Esto permite ver en qué nodo se ejecutan los pods o la IP.

Para borrar un pod:

`$ kubectl -n kube-system delete pod nombre_del_pod`

- Al hacer esto, Kubernetes crea uno nuevo con otro hash automáticamente.

Para ver el estado y eventos de un pod:

`$ kubectl describe pod nombre_del_pod`

### Manifiesto para pod simple

Secciones:
- `apiVersion`: La versión de la API de este recurso de Kubernetes. Puede cambiar dependiendo del tipo de recurso (`kind`). Es importante consultar la documentación de Kubernetes para determinar qué `apiVersion` usa el tipo `pod`.

- `metadata`: Contiene datos como nombre y etiquetas. El campo `name` es obligatorio.

- `spec`: Se compone de varias sub-secciones:
    - `containers`: Declarar los contenedores dentro del pod. Estos contenedores compartirán el `namespace` de red, es decir, todos los contenedores que se ejecuten bajo el mismo pod tendrán la misma IP. Dentro de `containers`, se declara el `name` y la `image` del contenedor.

Archivo de ejemplo: `01-pod.yaml`.

### Aplicar manifiesto de Kubernetes

`$ kubectl apply -f 01-pod.yaml`

- Si no se especifica un 'namespace', el manifiesto se aplicará en el namespace 'default'.

Para listar los pods en el namespace `default`, se puede usar cualquiera de los siguientes comandos:

`$ kubectl get pods`

o 

`$ kubectl -n default get pods`

### Ejecutar comando en pod

Para ejecutar un comando dentro de un pod llamado `nginx`, se utiliza el siguiente comando:

`$ kubectl exec -it nginx -- sh`

Esto ejecutará `sh` (un shell) dentro del pod `nginx`.

- No es necesario hacer SSH al nodo. Solo se utiliza la API de Kubernetes para interactuar con el contenedor dentro del pod.

- La opción `-it` permite la entrada interactiva y asigna una terminal pseudo-TTY.

- Se puede reemplazar `sh` con cualquier otro comando que se necesite ejecutar dentro del contenedor.

### Borrar un pod sin mecanismo de reinicio

Para borrar un pod sin un mecanismo de reinicio, se utiliza el siguiente comando:

`$ kubectl delete pod nginx`

El pod no se volverá a crear porque no hay ninguna política de reinicio definida para este pod.

### Opciones más comunes dentro del manifiesto de un pod

- `env`: Variables de entorno. Similar a Docker, se indican dentro de 'env' con el nombre de la variable y su valor. El valor puede derivarse de la información contenida en Kubernetes usando la ([`Downward API`](https://kubernetes.io/docs/tasks/inject-data-application/downward-api-volume-expose-pod-information/)), por ejemplo: 'status.hostIP'.




- `resources`: Forma de asignar recursos a los contenedores. Es posible asignar diferentes recursos a distintos contenedores mediante:

    - `requests`: Recursos garantizados que siempre estarán disponibles para el contenedor. 
    
    - `limits`: Límite de recursos que el contenedor puede usar. Si se sobrepasan los límites, el Kernel de Linux puede matar el proceso por usar más RAM de la permitida. En el caso de la CPU, el Kernel utiliza el servicio CPU throttling para limitar el uso de CPU hasta que el consumo disminuya.

    Comúnmente se definen `memory` y `cpu`:
    - `memory`: Memoria RAM (ejemplo: `64Mi`)
    - `cpu`: Medidos en unidades de CPU. Una CPU en Kubernetes equivale a 1 vCPU/Core. Para asignar recursos de CPU se utiliza `100m` o `0.1` para indicar que se usan `100milicores` o `100miliCPUs` (ejemplo: `200m`). No es posible superar las capacidades del pod. Si tenemos 1 core, no podemos asignar más de 5 contenedores que utilicen `200m` cada uno.

Nota1: Los recursos se definen por contenedor y no por pod.

Nota 2: Ya existen pods en ejecución en Kubernetes, por lo que hay que tener en cuenta que utilizan recursos.


- `readinessProbe`: Indica a Kubernetes que el contenedor está listo para recibir tráfico. Esto es útil para aplicaciones que tardan en iniciar, evitando que Kubernetes mate el proceso prematuramente. Kubernetes esperará un código de estado 200 (OK).

- `livenessProbe`: Indica a Kubernetes que el contenedor está activo y no debe apagarse. Kubernetes comprobará que el puerto esté abierto.

- `ports`: Para indicar el puerto del contenedor.

Archivo de ejemplo: `02-pod.yaml`

Para aplicar el manifiesto:

`$ kubectl apply -f 02-pod.yaml`

Para ver el estado del pod:

`$ kubeclt get pod nginx`

Para mostrar información adicional del pod:

`$ kubeclt get pod nginx -o wide`

Para mostrar toda la información en `yaml` del pod:

`$ kubeclt get pod nginx -o yaml`

Borrar el pod:

`$ kubectl delete pod nginx`

## Desplegar varios pods mediante `Deployment`

En este caso se utiliza un `Deployment`, que es un template para crear y desplegar pods. La estructura es similar a un pod, pero cambia el `kind` y el `apiVersion`.

También se ve un `spec` dentro de otro `spec`, que sirve como template para los pods.

`replicas`: Define la cantidad de pods en el deployment. Indica a Kubernetes cuántas réplicas de un pod se desean tener.

 En la definición del `deployment`  establece el número de réplicas (pods) de la aplicación que se desean ejecutar, y Kubernetes distribuye esas réplicas entre los nodos. Por ejemplo, si se establecen `5` réplicas en 3 nodos, algunos nodos tendrán más de una réplica de la aplicación en ejecución.

Archivo: `04-deployment.yaml`

Para aplicar el deployment y crear los pods:

`$ kubectl apply -f 04-deployment.yaml`

Este comando creará 2 pods con un hash en sus nombres para diferenciarlos. Durante el proceso de creación, si se consulta el estado de los pods, se puede ver:

- `0/1 READY` lo cual indica que el pod aún no está listo para recibir tráfico según `readinessProbe`.

Una vez ambos pods estén en estado `RUNNING`, se puede intentar eliminar uno de ellos para ver si Kubernetes crea un nuevo pod automáticamente, asegurándose de mantener siempre 2 réplicas activas.

Para consultar el estado de los deployments:

`$ kubectl get deployments -o wide`

Se pueden eliminar los deployments de la misma forma que los pods:

`$ kubectl delete deployment nginx-deployment`

## Desplegar varios pods mediante `Daemonset`

Un `DaemonSet` es una forma de desplegar un pod al igual que con los `Deployments`, pero los `DaemonSets` intentan adherirse a un modelo de un pod por nodo, ya sea en todo el clúster o en un subconjunto de nodos. Son normalmente utilizados en servicios de monitoreo y captura de logs.

En este caso se utiliza un `Daemonset`, que es un template para crear y desplegar pods. La estructura es similar nuevamente, pero cambia el `kind` y el `apiVersion`.

- No se establecen `replicas`: La cantidad de pods desplegados depende de la cantidad de nodos. Si hay dos nodos, se desplegará un pod en cada nodo.

- Si se agrega un nodo al clúster, el `DaemonSet` generará automáticamente un pod en ese nodo, cosa que no hace un `Deployment`.

En resumen, un `Daemonset` es un `Deployment`, pero sin la necesidad de definir réplicas.

Archivo: `03-daemonset.yaml`

Para aplicar el DaemonSet y crear los pods:

`$ kubectl apply -f 03-daemonset.yaml`

Si se consultan los pods, se puede observar que hay 2 pods `nginx` si existen 2 nodos, uno en cada nodo:

`$ kubectl get pods -o wide`

Igual que con los deployments, si se elimina un pod, este se volverá a desplegar automáticamente:

`$ kubectl delete pod nginx-hash`

Es posible eliminar despliegues de DaemonSets de la siguiente forma:

`$ kubectl delete -f 03-daemonset.yaml`

## Desplegar varios pods mediante `StatefulSet`

El despliegue con `StatefulSet` es similar al despliegue con `Deployment`, pero en este caso, los pods tienen un volumen asignado, similar a cómo funciona en Docker con los contenedores. Básicamente, es un directorio o un disco vinculado a un pod, y el pod siempre estará vinculado a ese disco, garantizando que los datos no se pierdan. Esto es muy útil para bases de datos desplegadas mediante pods, donde los datos deben persistir.

Por ejemplo, un pod de `mysql` debería desplegarse utilizando un StatefulSet de manera que el disco siempre esté vinculado al pod y los datos no se pierdan. Si no se hace así y no se usan volúmenes, cuando se borre el pod, los archivos se perderán.

Esto se puede probar con un proveedor Cloud como DigitalOcean.

Para consultar el volumen (PVC - PersistentVolumeClaim):

`$ kubectl get pvc`

Para consultar los detalles de un PVC determinado:

`$ kubectl describe pvc nombre_pvc`

Para consultar el `StatefulSet`: 

`$ kubectl get StatefulSet`

o 

`$ kubectl get sts`

Los `StatefulSets` son muy útiles para manejar bases de datos, balanceadores de carga, almacenamiento en S3 (Amazon), y otros servicios que requieren persistencia de datos.

## Networking Kubernetes (Avanzado)

Para más información, consultar la documentación oficial de: [Cluster Networking](https://kubernetes.io/docs/concepts/cluster-administration/networking/)

Comentarios:

- Cada pod tiene su propia IP, pero cada contenedor dentro de un pod compartirá la IP del pod. Si hay un pod con 3 contenedores, todos tendrán la misma IP, que es la del pod. Es importante gestionar adecuadamente los puertos de los contenedores para evitar conflictos.

En Kubernetes, existen distintos tipos de servicios, que son el mecanismo que permite comunicar pods. Los servicios más comunes son:

- `ClusterIP`: Asigna una IP fija dentro del clúster. Este servicio actúa como un pequeño balanceador de carga entre todos los pods asignados al servicio. Es el tipo de servicio predeterminado y es accesible solo dentro del clúster.

- `NodePort`: Crea un puerto en cada nodo que va a recibir el tráfico y lo va a redirigir a los pods específicos. Por ejemplo, si queremos acceder al pod del servicio A, podemos hacerlo a través de un puerto específico en cualquier nodo del clúster. El tráfico será redirigido al pod adecuado, sin importar en qué nodo se esté ejecutando.

- `LoadBalancer`: Este servicio está enfocado a entornos en la nube. Crea balanceadores de carga en el proveedor de servicios en la nube y redirecciona el tráfico entre los pods. Es ideal para exponer aplicaciones al exterior del clúster.

### Tipos de servicios

Para esta parte se lanzará un pod con Ubuntu que se dejará en `sleep`.

Primero, se aplica el manifiesto para crear el pod:

`$ kubectl apply -f 06-randompod.yaml`

Para acceder al mismo, se puede ejecutar la siguiente línea:

`$ kubectl exec -ti ubuntu /bin/bash`

Esto abrirá una sesión interactiva de bash dentro del pod de Ubuntu.

#### ClusterIP

Se realiza un `Deployment` de la `hello-app` de Google. Además, se añade una `label` con el valor `hello` y el nombre `role`. A continuación, se crea un servicio del tipo `clusterIP` con el nombre `hello` y el puerto `8080`, apuntando al puerto `8080` del contenedor.

A este tipo de servicio se le debe indicar que utilice el `selector` con la etiqueta `role` y el valor `hello`, de forma que coincida con lo definido en el `Deployment`.

El servicio redirigirá al tráfico a todos aquellos pods que tengan la etiqueta `label` con el valor especificado en el servicio (`hello`).

Esto se realiza porque las IPs de los pods pueden cambiar cuando estos son eliminados y recreados. El servicio gestiona automáticamente la resolución de las IPs de los pods que coinciden con el selector, evitando la necesidad de manejar IPs manualmente.

Archivo: `07-hello-deployment-svc-clusterIP.yaml`

Para crear el deployment y el servicio:

`$ kubectl apply -f 07-hello-deployment-svc-clusterIP.yaml`

Para acceder a toda la información (servicios, pods, despliegues, etc.):

`$ kubectl get all`

- Se puede observar que habrá 3 pods en ejecución del deployment `hello` de la aplicación de Google.
- También se observa el servicio `hello` creado, identificado con una IP y el puerto `8080`.

Para ver las IPs de los contenedores de los pods a los que el servicio `hello` está asociado:

`$ kubectl describe svc hello`

- `svc` es la forma abreviada de poner `service`.

En la sección `Endpoints` se pueden ver las IPs de los contenedores de los pods. También se puede ver en la opción `Selector` el valor `role=hello`, que es el que se había definido en el servicio.

Para comprobar que esta información coincide con los pods:

`$ kubectl get pods -o wide`

Se puede comprobar que las IPs son las mismas que las listadas en la sección `Endpoints`.

Si se elimina uno de los pods, el `Deployment` levantará nuevamente el pod con una misma IP o diferente. Esto automáticamente será detectado por el servicio `hello` que modificará el `Endpoint` si es necesario para siempre apuntar al pod correspondiente. Esto significa que el servicio balancea la carga asignando nuevos `Endpoints` según sea necesario.

Se comprueba a partir de lo siguiente:

Acceder al pod de Ubuntu:

`$ kubectl exec -it ubuntu -- bash`

Y se hace `ping` desde este pod al servicio `hello`, tal que:

`$ ping hello`

- Es necesario instalar previamente el paquete `iputils-ping`.

También se puede hacer con `curl` (necesario instalar previamente):

`$ curl http://hello:8080`

Si se realiza esto varias veces, se puede ver que cada vez responde un pod diferente. Esto es debido al balanceador de carga del servicio, que distribuye las solicitudes entre los diferentes pods.

####  NodePort

En este caso, es necesario especificar el tipo de servicio `NodePort`, porque de lo contrario, por defecto, se utiliza el servicio `ClusterIP`.

Al utilizar `NodePort`, se puede agregar la opción `nodePort` en la sección `ports` para indicar en qué puerto se quiere crear el servicio en cada nodo.

Archivo: `08-hello-deployment-svc-nodePort.yaml`

Se hacen los mismos pasos que en el punto anterior, es decir, `apply` y `get all` para obtener toda la información. Aquí se puede ver que se ha creado el servicio `hello ` de tipo `NodePort` y hace uso del puerto `30000`.

El servicio `NodePort` creará un puerto en cada nodo (aunque no esté ejecutándose el pod en ese nodo) y redirigirá el tráfico recibido en ese puerto a los pods correspondientes.

Para acceder a la información de los tres nodos:

`$ kubectl get nodes -o wide`

A partir de las IPs de los nodos, se puede comprobar el funcionamiento del servicio desde el host:

`$ curl http://ip_externa_de_un_nodo:30000`

Esto hará que cualquiera de los pods responda en ese nodo. Se recomienda hacer la prueba con el nodo que tenga el mayor número de pods para observar que cada vez que se realice la solicitud, responderá un pod diferente, balanceando así la carga entre los pods.

- El puerto especificado en nodePort debe estar en el rango permitido (generalmente entre `30000` y `32767`) y debe estar disponible en todos los nodos.

- Si no se especifica un `nodePort`, Kubernetes asignará automáticamente un puerto disponible dentro del rango permitido.

#### Load Balancer

En este caso, también es necesario especificar el tipo de servicio `LoadBalancer`, porque de lo contrario, por defecto, se utiliza el servicio `ClusterIP`.

Al utilizar `LoadBalancer` no se le agregan más opciones.

Archivo: `09-hello-deployment-svc-loadBalancer.yaml`

Se hacen los mismos pasos que en el punto anterior, es decir, `apply` y `get all` para obtener toda la información. 

Para acceder a la información de los tres nodos:

`$ kubectl get nodes -o wide`

Para acceder a la información del servicio:

`$ kubectl get svc`

En este punto, se observa que la columna `EXTERNAL-IP` tiene el valor `pending`. Kubernetes está solicitando un balanceador de carga. Una vez que el balanceador de carga esté disponible, los pods se asignarán a esa IP, y al hacer una solicitud al balanceador de carga, este responderá con uno de los pods.

La diferencia con `NodePort` es que en NodePort, la IP está vinculada a cada nodo, por lo que hay que conocer la IP de cada nodo. En cambio, con `LoadBalancer`, la IP siempre será la misma y se podrá acceder al servicio a través de esa IP externa.

A partir de la IP externa del servicio, se puede comprobar el funcionamiento del servicio desde el host:

`$ curl http://ip_externa_svc:8080`

- Este servicio depende de un proveedor de nube para obtener la IP externa. Es necesario asegurarse de que el clúster de Kubernetes esté configurado con un proveedor de nube compatible para utilizar servicios `LoadBalancer`.

- El tiempo que tarda en asignarse la `EXTERNAL-IP` puede variar dependiendo del proveedor de nube.


## Otras opciones de interés:

- [`ConfigMaps`](https://kubernetes.io/es/docs/concepts/configuration/configmap/): Un ConfigMap es un objeto de la API utilizado para almacenar datos no confidenciales en el formato clave-valor. Los Pods pueden utilizar los ConfigMaps como variables de entorno, argumentos de la línea de comandos o como ficheros de configuración en un volumen.

- [`Secrets`](https://kubernetes.io/es/docs/concepts/configuration/secret/): Los objetos de tipo Secret en Kubernetes permiten almacenar y administrar información confidencial, como contraseñas, tokens OAuth y llaves SSH. Almacenar esta información en un Secret es más seguro y flexible que incluirla directamente en la definición de un Pod o en una imagen de contenedor.
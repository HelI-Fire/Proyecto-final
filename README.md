# Proyecto-final
Carpeta principal de nuestro proyecto final de analisis de algoritmos.

Nombre del proyecto: PRICES

Pagina URL: https://heli-fire.github.io/Proyecto-final/

Integrantes:
1. Castañeda Carrillo Isaac
2. Daza Esparza Logan Ronet
3. González López Aldo Lissandro
4. Santana Rodríguez Angel Ulises

Descripción:
En este proyecto se tomo como tarea la realizacion de una tienda en linea de ejemplo que permite ordenar un catalogo de productos por precio y mostrar paso a paso como lo hace el algoritmo Bubble Sort, con cada comparacion e intercambio. La tienda esta conectada a Firebase y cuenta con registro e inicio de sesion, carrito de compras y un historial de compras. Tambien se midio Bubble Sort contra otros algoritmos de ordenamiento para justificar cual conviene segun el tamaño y el orden de los datos.

Objetivo:
Desarrollar una tienda en linea que ordene sus productos por precio mediante Bubble Sort, mostrando sus comparaciones e intercambios, y evaluar experimentalmente a Bubble Sort frente a otras estrategias de ordenamiento para determinar con evidencia cual conviene segun el tamaño y el orden inicial de los datos.

Algoritmos implementados:
1. Bubble sort (el que se anima en la tienda)
2. Insertion sort
3. Merge sort
4. Quick sort
5. Array.sort nativo de JavaScript (solo como referencia)

Los algoritmos 2 al 5 se miden en el banco de pruebas, no en la pagina de la tienda.

Tecnologias utilizadas:
1. HTML, CSS y JavaScript
2. Firebase (Authentication y Firestore)
3. Node.js (banco de pruebas)
4. GitHub Pages
5. Visual Studio Code

Como ejecutar el proyecto:
Para ejecutar la pagina web, solo es necesario abrir el link de la pagina, no requiere instalar nada. Contiene el catalogo de productos con botones para ordenarlos con Bubble Sort, cambiar el orden (menor a mayor o mayor a menor), ajustar la velocidad, pausar y restablecer. Para agregar productos al carrito es necesario crear una cuenta o iniciar sesion.

Uso de la aplicacion:

1. Explora el catalogo, busca productos por nombre o filtralos por categoria (Tecnologia, Audio, Accesorios y Hogar).

2. Elige el orden, ajusta la velocidad y presiona "Ordenar con Bubble Sort" para ver las comparaciones e intercambios entre productos vecinos, junto con los contadores de comparaciones, intercambios y pasadas.

3. Inicia sesion para agregar productos al carrito, cambiar cantidades, finalizar la compra (el pago es simulado) y consultar tus compras anteriores en "Mis compras".

Resultados de las mediciones:
Con los 12 productos del catalogo todos los algoritmos terminan en menos de 2 microsegundos, por lo que elegir uno u otro no cambia nada para el usuario y Bubble Sort se justifica por su valor didactico. Con 10,000 productos aleatorios Bubble Sort tardo 368 ms contra 1.69 ms de Quick Sort, unas 218 veces mas. Insertion Sort resulto muy competitivo con listas casi ordenadas, y Merge Sort, Quick Sort y el ordenamiento nativo son los que escalan mejor.

Deployment:
El proyecto está alojado y disponible en línea a través de GitHub Pages, permitiendo su acceso directo mediante un navegador web.

Organizacion del equipo:

Castañeda Carrillo Isaac - Encargado de la implementacion del algoritmo Bubble Sort y la animacion de comparaciones e intercambios.

González López Aldo Lissandro - Encargado de la estructura HTML de la tienda y la organizacion del catalogo.

Daza Esparza Logan Ronet - Encargado del diseño CSS, los estilos y la adaptacion a diferentes dispositivos.

Santana Rodriguez Angel Ulises - Encargado de las funcionalidades JavaScript de busqueda, filtros y manejo de productos.

Como equipo tambien realizamos la integracion de los archivos, las pruebas generales y la documentacion del proyecto.

Aprendizajes y conclusiones:
Con esta actividad pudimos ver con datos algo que en clase se explica con notacion: que la diferencia entre un algoritmo cuadratico y uno n log n si importa cuando crecen los datos. Bubble Sort es la opcion correcta para nuestra tienda de 12 productos porque lo que se busca es poder ver el algoritmo, pero no es adecuado para catalogos grandes. Tambien nos permitio acercarnos un paso mas a la experiencia laboral al utilizar GitHub para subir actividades, trabajar en equipo y coordinarnos entre los miembros del equipo.

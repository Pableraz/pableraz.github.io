# High-Performance Autonomous Soccer Robot ⚽🤖
> **Desarrollo de un robot mecatrónico autónomo de alto rendimiento bajo el reglamento oficial de la Copa FutBotMX (Categoría Ágil).**

Este repositorio contiene el firmware en **Embedded C** desarrollado para un robot de fútbol autónomo, diseñado para localizar un balón emisor de infrarrojos (IR) [1], evadir el perímetro de la cancha mediante sensores de reflectancia y ejecutar disparos a gol mediante un actuador electromecánico [2, 3].

---

## 🛠️ Especificaciones de Hardware (BOM)

* **Microcontrolador Principal (Cerebro):** Microchip **PIC18F46Q10** ejecutándose a **64 MHz** de frecuencia interna [4].
* **Sensores de Percepción:**
  * **Localización del Balón:** 4x Sensores Infrarrojos **TSSP4038** (modulados a 38 kHz para filtrar el ruido de iluminación ambiental) [4, 5].
  * **Protección Perimetral:** 2x Sensores de reflectancia **CNY70** configurados con resistencia Pull-Down y lectura analógica ADC [3, 4].
* **Tren Motriz e Inercial:**
  * 4x Motores con reducción **GA12-N20** (12V, 300 RPM) [4].
  * 4x **Llantas Omnidireccionales** de 48mm montadas en configuración de tracción holonómica [4].
  * 2x Drivers de motor **TB6612FNG** (controlados mediante PWM) [4, 6].
* **Sistema de Disparo (Kicker):** Solenoide de empuje **JF-0530B (12V, 5N)** acoplado a un circuito de descarga con un **capacitor de 3300µF / 50V** para acumulación de energía transitoria [4, 7].
* **Sistema de Alimentación:** Batería **LiPo 3S (11.1V, 1500mAh)** con división estricta de etapas: potencia directa a motores y lógica regulada a 5V mediante un módulo Buck **LM2596** [4, 8-10].

---

## 🧠 Arquitectura de Software y Control

Para lograr un sistema en tiempo real altamente reactivo en un microcontrolador de un solo núcleo, se implementó una **arquitectura orientada a eventos**:

              ┌───────────────────────────┐
              │ Timer0 Interrupt (~10ms)  │
              └─────────────┬─────────────┘
                            │ (Asíncrono)
                            ▼
                   [ ball_detected ]  <-- (Variable volatile)
                            │
                            ▼
┌───────────────────────────────────────────────────────────┐
│                   BUCLE PRINCIPAL (while)                 │
├───────────────────────────────────────────────────────────┤
│                                                           │
│   1. ¿Lectura ADC (CNY70) > Umbral (400)?                 │
│      ├── SÍ ──> [Rutina de Escape] (Retroceso y Giro)     │
│      │                                                    │
│      └── NO ──> 2. Evaluar estado de [ ball_detected ]    │
│                    ├── Caso 1 (Frente): Adelante + Kicker │
│                    ├── Caso 2/3: Corrección Diagonal      │
│                    └── Caso 4/5/6: Giro de Búsqueda       │
│                                                           │
└───────────────────────────────────────────────────────────┘

### Características Clave del Código:
1. **Multitarea Asíncrona (Timer0 ISR):** Se configuró el temporizador por hardware para interrumpir el flujo principal cada 10ms [Conversación reciente]. Lee las señales digitales de los sensores de balón de forma asíncrona y guarda el estado en la variable global `ball_detected` [Conversación reciente].
2. **Uso de la palabra clave `volatile`:** La variable de estado se declaró como `volatile int` para impedir que el compilador optimizara el acceso guardándola en registros del caché, forzándolo a leer la memoria RAM directamente en cada ciclo [Conversación reciente].
3. **Control de Excepciones Prioritario:** La lectura analógica del **ADC** (sensores de línea CNY70) tiene prioridad absoluta en el bucle principal [Conversación reciente]. Si el voltaje supera el umbral de **400** (línea blanca), se ignora el estado del balón para realizar una maniobra de retroceso de emergencia, evitando la descalificación reglamentaria [23, 48, Conversación reciente].

---

## 📐 Diseño de Ingeniería y Cumplimiento Normativo

El robot fue diseñado mecánicamente desde cero respetando los límites de la **Categoría Ágil** de la Copa FutBotMX [1]:
* **Dimensiones:** Diámetro inferior a 22 cm, peso total menor a 1.4 kg [1].
* **Estructura:** Chasis cilíndrico impreso en 3D para distribuir los impactos [11].
* **Seguridad:** Puntos de prueba de voltaje obligatorios integrados para verificación de jueces, cableado cubierto y asa de manipulación con espacio libre de 5 cm [12-14].

---

## 👥 Integrantes del Equipo (UPSIN)
* **José Pablo Morales Tirado** (Programación y Control)
* **Hyrum Manuel Bernal Rodríguez** (Electrónica y Potencia)
* **Travis Manuel Loaeza Ibarra** (Diseño Mecánico)
* **Diego Francisco Nieto Valdez** (Integración de Sistemas)
* **Luis Pablo Uribe Miranda** (Manufactura y Chasis)
* **Luis Mario Canjura Navidad** (Pruebas y Calibración)

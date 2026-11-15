#include "bitConfig.h"

// Variables globales para el estado del balón
volatile int ball_detected = 0; 
// 1: Frente, 2: Diag_Izq, 3: Diag_Der, 4: Búsqueda_CW, 5: Búsqueda_CCW, 0: Nada

// --- INTERRUPCIÓN DEL TIMER ---
void __interrupt() INTERRUPT_Manager(void) {
    if (PIR0bits.TMR0IF) { // Interrupción cada ~10ms
        // Prioridad de detección
        if (BALL_FRONT_IZQ == 0 && BALL_FRONT_DER == 0) ball_detected = 1;
        else if (BALL_FRONT_IZQ == 0) ball_detected = 2;
        else if (BALL_FRONT_DER == 0) ball_detected = 3;
        else if (BALL_BACK_IZQ == 0)  ball_detected = 4;
        else if (BALL_BACK_DER == 0)  ball_detected = 5;
        else if (BALL_BACK_IZQ == 0 && BALL_BACK_DER == 0) ball_detected = 6;
        else ball_detected = 0;

        TMR0L = 100; // Recarga de Timer
        PIR0bits.TMR0IF = 0; // Limpiar bandera
    }
}

// --- CONFIGURACIÓN DE HARDWARE ---
void Timer0_Init() {
    T0CON0 = 0x80; // Habilitar TMR0, 8 bits
    T0CON1 = 0x45; // Reloj Fosc/4, Prescaler 1:32
    TMR0L = 100;    
    PIE0bits.TMR0IE = 1; // Habilitar interrupción de Timer0
    INTCONbits.GIE = 1;  // Interrupciones globales
    INTCONbits.PEIE = 1; // Interrupciones periféricas
}

//FUNCIÓN PARA AJUSTAR POTENCIA DE MOTORES AL 50%
void aplicar_potencia(int duracion_ms) {
    int ciclos = duracion_ms; 
    while(ciclos--) {
        // ENCENDER (50% de ciclo de trabajo)
        PWMA_B = 1; PWMB_B = 1; PWMA_F = 1; PWMB_F = 1;
        __delay_us(700);
        // APAGAR
        PWMA_B = 0; PWMB_B = 0; PWMA_F = 0; PWMB_F = 0;
        __delay_us(300);
    }
}

// --- FUNCIONES DE MOVIMIENTO ---

void stop() {
    A1_B=0; A2_B=0; B1_B=0; B2_B=0;
    A1_F=0; A2_F=0; B1_F=0; B2_F=0;
    PWMA_B=0; PWMB_B=0; PWMA_F=0; PWMB_F=0;
}

void adelante(int ms) {
    A1_B=1; A2_B=0; B1_B=1; B2_B=0;
    A1_F=1; A2_F=0; B1_F=1; B2_F=0;
    aplicar_potencia(ms);
}

void atras(int ms) {
    A1_B=0; A2_B=1; B1_B=0; B2_B=1;
    A1_F=0; A2_F=1; B1_F=0; B2_F=1;
    aplicar_potencia(ms);
}

// --- MOVIMIENTOS EN DIAGONAL ---

void diagonal_adelante_derecha(int ms) {
    A1_F=1; A2_F=0; B1_B=1; B2_B=0;
    B1_F=0; B2_F=0; A1_B=0; A2_B=0;
    aplicar_potencia(ms);
}

void diagonal_adelante_izquierda(int ms) {
    B1_F=1; B2_F=0; A1_B=1; A2_B=0;
    A1_F=0; A2_F=0; B1_B=0; B2_B=0;
    aplicar_potencia(ms);
}

void diagonal_atras_derecha(int ms) {
    B1_F=0; B2_F=1; A1_B=0; A2_B=1;
    A1_F=0; A2_F=0; B1_B=0; B2_B=0;
    aplicar_potencia(ms);
}

void diagonal_atras_izquierda(int ms) {
    B1_F=0; B2_F=0; A1_B=0; A2_B=0;
    A1_F=0; A2_F=1; B1_B=0; B2_B=1;
    aplicar_potencia(ms);
}

// --- GIROS ---

void giro_cw(int ms) {
    A1_F=1; A2_F=0; B1_F=0; B2_F=1;
    A1_B=1; A2_B=0; B1_B=0; B2_B=1;
    aplicar_potencia(ms);
}

void giro_ccw(int ms) {
    A1_F=0; A2_F=1; B1_F=1; B2_F=0;
    A1_B=0; A2_B=1; B1_B=1; B2_B=0;
    aplicar_potencia(ms);
}

void disparar() {
    KICKER = 0;     // ENVÍA UN 0 PARA DISPARAR EL PATEADOR
    __delay_ms(50);         // PULSO CORTO DE 50MS
    KICKER = 1;     // APAGAMOS EL PATEADOR
}

// --- LÓGICA ADC ---
void ADC_Init() {
    // 1. Configurar Pines como Entradas Analógicas
    // Pin 7 -> RA5 (ANA5)
    TRISAbits.TRISA5 = 1;      
    ANSELAbits.ANSELA5 = 1;    
    
    // Pin 20 -> RD1 (AND1)
    TRISDbits.TRISD1 = 1;      
    ANSELDbits.ANSELD1 = 1;    

    // 2. Configurar ADC con Computación (ADCC)
    ADCON0bits.ADON = 1;       // Encender ADC
    ADCON0bits.ADCONT = 0;     // Modo de conversión única (no continuo)
    ADCON0bits.ADCS = 1;       // Reloj FRC (Oscilador dedicado RC)
    ADCON0bits.ADFM = 1;       // Formato: Justificación derecha (10 bits)
    
    // 3. Referencias de Voltaje (VDD y VSS)
    ADREFbits.ADNREF = 0;      // VREF- = VSS
    ADREFbits.ADPREF = 0;      // VREF+ = VDD       
}

uint16_t ADC_ReadChannel(uint8_t channel) {
    ADPCH = channel;           // Asignar canal al multiplexor del ADC
    __delay_us(10);            // Tiempo de adquisición (Tacq)
    
    ADCON0bits.GO = 1;         // Iniciar conversión
    while (ADCON0bits.GO);     // Esperar a que termine la conversión
    
    // Unir registros ADRESH y ADRESL para obtener la lectura de 10 bits (0-1023)
    return ((uint16_t)(ADRESH << 8) | ADRESL);
}

int detectaLinea(uint8_t canal){
    uint16_t lectura = ADC_ReadChannel(canal);
    if (lectura > UMBRAL_LINEA) {
        return 1;
    } else {
        return 0;
    }
}

void pinInit() {
    ANSELB=0; ANSELC=0; ANSELD=0;
    TRISB &= 0xE0; // B0-B4 Salidas
    TRISC &= 0x1F; // C5-C7 Salidas
    TRISD &= 0x0F; // D4-D7 Salidas
    
    // Configuración CNY70 (Pines 7 y 20)
    TRISAbits.TRISA5 = 1; ANSELAbits.ANSELA5 = 1; // Frontal Izq (AN4)
    TRISDbits.TRISD1 = 1; ANSELDbits.ANSELD1 = 1; // Frontal Der (AN25)
    
    // Sensores IR como entradas digitales [1]
    TRISAbits.TRISA0 = 1; TRISAbits.TRISA1 = 1;
    TRISCbits.TRISC2 = 1; TRISCbits.TRISC3 = 1;
    ANSELAbits.ANSELA0 = 0; ANSELAbits.ANSELA1 = 0;
    ANSELCbits.ANSELC2 = 0; ANSELCbits.ANSELC3 = 0;
    
    // Kicker [1]
    ANSELBbits.ANSELB5 = 0; TRISBbits.TRISB5 = 0;
    KICKER = 1; // Reposo apagado
    
    stop();
}

void main(void) {
    pinInit();
    ADC_Init();
    Timer0_Init(); // Configurado igual que en el paso anterior
    
    __delay_ms(1000); // Carga del capacitor de 3300uF [1]

    while(1) {
        // --- PRIORIDAD 1: SEGURIDAD (CNY70) ---
        // Si cualquiera de los dos sensores frontales toca la línea blanca de 2 cm [2]
        if (detectaLinea(CH_FRONT_IZQ) || detectaLinea(CH_FRONT_DER)) {
            atras(400); 
            giro_cw(400);
            stop();
            __delay_ms(100);
        }
        
        // --- PRIORIDAD 2: BALÓN (Timer0) ---
        else {
            switch(ball_detected) {
                case 1: 
                    adelante(50); 
                    disparar(); 
                    break;
                case 2: diagonal_adelante_izquierda(50); break;
                case 3: diagonal_adelante_derecha(50); break;
                case 4: giro_ccw(100); break;
                case 5: giro_cw(100); break;
                case 6: giro_cw(300); break;
                default: stop(); break;
            }
        }
    }
}
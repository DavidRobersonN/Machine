#ifndef CONFIG_H
#define CONFIG_H

#include <Arduino.h>

// =======================
// PINOS
// =======================

const int LED_PIN = LED_BUILTIN;

// Sensor lateral
const int LATERAL_SENSOR_PIN = A0;

// Driver STEP/DIR do motor da roda
const int MOTOR_RODA_STEP_PIN = 31;
const int MOTOR_RODA_DIR_PIN = 32;

// Entrada analogica do modulo JY-S60 para tensao/celula de carga
const int LOAD_CELL_SENSOR_PIN = A1;

// Valvulas solenoides dos cilindros pneumaticos
const int PNEUMATIC_SPOKE_TENSION_LEFT_PIN = 28;
const int PNEUMATIC_SPOKE_TENSION_RIGHT_PIN = 29;
const int PNEUMATIC_NIPPLE_ARM_LEFT_PIN = 24;
const int PNEUMATIC_NIPPLE_ARM_RIGHT_PIN = 25;
const int PNEUMATIC_NIPPLE_LIFT_LEFT_PIN = 26;
const int PNEUMATIC_NIPPLE_LIFT_RIGHT_PIN = 27;

// =======================
// CONFIGURAÇÕES DO MOTOR
// =======================

const float MOTOR_RODA_MIN_SPEED = 50.0;
const float MOTOR_RODA_MAX_SPEED = 1000.0;
const float MOTOR_RODA_SPEED_STEP = 100.0;
const float MOTOR_RODA_ACCELERATION = 800.0;
const float MOTOR_RODA_INITIAL_SPEED = 50.0;

// =======================
// CONFIGURAÇÕES DE POSIÇÃO DA RODA
// =======================

// Sua roda tem 36 raios.
const int MOTOR_RODA_TOTAL_SPOKES = 36;

// Valor padrao ao ligar o Arduino. Durante o uso, o backend pode sobrescrever
// este numero com CONFIG_MOTOR_STEPS_PER_WHEEL_TURN vindo do Django Admin.
// A calibracao correta e a quantidade de passos para a roda dar 1 volta real.
const long MOTOR_RODA_STEPS_PER_WHEEL_REVOLUTION = 1000;

// =======================
// CONFIGURAÇÕES DO SENSOR LATERAL
// =======================

// 20 ms = aproximadamente 50 leituras/envios por segundo.
const unsigned long SENSOR_INTERVAL = 20;

// O sensor vai de:
// RAW 0    = -15 mm
// RAW 1023 = +15 mm
const float SENSOR_RANGE_MM = 30.0;
const float SENSOR_HALF_RANGE_MM = SENSOR_RANGE_MM / 2.0;

// =======================
// CONFIGURACOES DO JY-S60
// =======================

// 80 ms = aproximadamente 12 leituras/envios por segundo.
const unsigned long SPOKE_TENSION_INTERVAL = 80;
// Fator divisor: kg = (raw - tara) / fator.
const float LOAD_CELL_CALIBRATION_FACTOR = 1.0;
const bool LOAD_CELL_DEBUG_RAW_ALWAYS = false;
// Modo de teste: imprime apenas o RAW da celula de carga na Serial.
// Deixe false para usar a interface completa.
const bool LOAD_CELL_SERIAL_RAW_ONLY = false;
const bool LOAD_CELL_USE_FAKE_RAW = false;
const int LOAD_CELL_FAKE_RAW_VALUE = 235;
const int LOAD_CELL_SAMPLES = 4;
const float LOAD_CELL_FILTER_ALPHA = 0.08;
// Inverte o calculo quando o peso sobe no sentido contrario.
const bool LOAD_CELL_READING_INVERTED = false;

#endif

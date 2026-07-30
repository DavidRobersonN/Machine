#include <Arduino.h>

#include "Config.h"
#include "Led.h"
#include "LateralSensor.h"
#include "MotorRoda.h"
#include "PneumaticCylinders.h"
#include "SerialCommandHandler.h"
#include "SpokeTensionSensor.h"

// =======================
// OBJETOS DO SISTEMA
// =======================

Led led(LED_PIN);

LateralSensor lateralSensor(
  LATERAL_SENSOR_PIN,
  SENSOR_INTERVAL,
  SENSOR_RANGE_MM
);

MotorRoda motorRoda(
  MOTOR_RODA_STEP_PIN,
  MOTOR_RODA_DIR_PIN,
  MOTOR_RODA_MIN_SPEED,
  MOTOR_RODA_MAX_SPEED,
  MOTOR_RODA_SPEED_STEP,
  MOTOR_RODA_ACCELERATION,
  MOTOR_RODA_INITIAL_SPEED,
  MOTOR_RODA_TOTAL_SPOKES,
  MOTOR_RODA_STEPS_PER_WHEEL_REVOLUTION
);

SpokeTensionSensor spokeTensionSensor(
  LOAD_CELL_SENSOR_PIN,
  SPOKE_TENSION_INTERVAL,
  LOAD_CELL_CALIBRATION_FACTOR
);

PneumaticCylinders pneumaticCylinders(
  PNEUMATIC_SPOKE_TENSION_LEFT_PIN,
  PNEUMATIC_SPOKE_TENSION_RIGHT_PIN,
  PNEUMATIC_NIPPLE_ARM_LEFT_PIN,
  PNEUMATIC_NIPPLE_ARM_RIGHT_PIN,
  PNEUMATIC_NIPPLE_LIFT_LEFT_PIN,
  PNEUMATIC_NIPPLE_LIFT_RIGHT_PIN
);

SerialCommandHandler serialCommandHandler(
  led,
  lateralSensor,
  motorRoda,
  pneumaticCylinders,
  spokeTensionSensor
);

// =======================
// SETUP
// =======================

void setup() {
  Serial.begin(115200);

  led.begin();
  lateralSensor.begin();
  motorRoda.begin();
  pneumaticCylinders.begin();
  spokeTensionSensor.begin();

  if (LOAD_CELL_SERIAL_RAW_ONLY) {
    return;
  }

  if (LOAD_CELL_DEBUG_RAW_ALWAYS) {
    spokeTensionSensor.startLoadCellReading();
  }

  delay(300);

  Serial.println("{\"success\":true,\"type\":\"startup\",\"message\":\"arduino_iniciado_com_sensor_lateral_jy_s60_e_pneumatica\"}");
  Serial.flush();
}

// =======================
// LOOP
// =======================

void loop() {
  if (LOAD_CELL_SERIAL_RAW_ONLY) {
    spokeTensionSensor.sendLoadCellRawOnly();
    return;
  }

  serialCommandHandler.update();

  motorRoda.update();

  lateralSensor.update();

  spokeTensionSensor.update();
}

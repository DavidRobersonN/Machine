from django.db import migrations, models


def move_existing_conflicting_pins(apps, _schema_editor):
    MachineConfig = apps.get_model('machine', 'MachineConfig')

    MachineConfig.objects.filter(
        spoke_tension_left_dout_pin=3,
        spoke_tension_left_sck_pin=2,
    ).update(
        spoke_tension_left_dout_pin=22,
        spoke_tension_left_sck_pin=23,
    )

    MachineConfig.objects.filter(
        pneumatic_spoke_tension_left_pin=22,
        pneumatic_spoke_tension_right_pin=23,
    ).update(
        pneumatic_spoke_tension_left_pin=28,
        pneumatic_spoke_tension_right_pin=29,
    )


class Migration(migrations.Migration):

    dependencies = [
        ('machine', '0016_load_cell_state_and_config'),
    ]

    operations = [
        migrations.AlterField(
            model_name='machineconfig',
            name='spoke_tension_left_dout_pin',
            field=models.IntegerField(
                default=22,
                help_text='Pino DT/DOUT do HX711 do lado esquerdo.',
                verbose_name='Pino DOUT esquerdo',
            ),
        ),
        migrations.AlterField(
            model_name='machineconfig',
            name='spoke_tension_left_sck_pin',
            field=models.IntegerField(
                default=23,
                help_text='Pino SCK/CLK do HX711 do lado esquerdo.',
                verbose_name='Pino SCK esquerdo',
            ),
        ),
        migrations.AlterField(
            model_name='machineconfig',
            name='pneumatic_spoke_tension_left_pin',
            field=models.IntegerField(
                default=28,
                help_text='Pino da valvula solenoide do cilindro de tensao esquerdo.',
                verbose_name='Cilindro tensao esquerdo',
            ),
        ),
        migrations.AlterField(
            model_name='machineconfig',
            name='pneumatic_spoke_tension_right_pin',
            field=models.IntegerField(
                default=29,
                help_text='Pino da valvula solenoide do cilindro de tensao direito.',
                verbose_name='Cilindro tensao direito',
            ),
        ),
        migrations.RunPython(
            move_existing_conflicting_pins,
            migrations.RunPython.noop,
        ),
    ]

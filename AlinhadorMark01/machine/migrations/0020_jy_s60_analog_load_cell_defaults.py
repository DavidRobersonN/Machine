from django.db import migrations, models


def reset_hx711_calibration_defaults(apps, schema_editor):
    MachineConfig = apps.get_model('machine', 'MachineConfig')

    MachineConfig.objects.filter(
        load_cell_calibration_factor=-7050,
    ).update(load_cell_calibration_factor=1)

    MachineConfig.objects.filter(
        spoke_tension_left_calibration_factor=-7050,
    ).update(spoke_tension_left_calibration_factor=1)

    MachineConfig.objects.filter(
        spoke_tension_right_calibration_factor=-7050,
    ).update(spoke_tension_right_calibration_factor=1)


class Migration(migrations.Migration):

    dependencies = [
        ('machine', '0019_load_cell_ready'),
    ]

    operations = [
        migrations.AlterField(
            model_name='machineconfig',
            name='load_cell_calibration_factor',
            field=models.FloatField(
                default=1,
                help_text='Fator de calibracao usado pela tela de celula de carga.',
                verbose_name='Fator de calibracao da celula de carga',
            ),
        ),
        migrations.AlterField(
            model_name='machineconfig',
            name='spoke_tension_left_calibration_factor',
            field=models.FloatField(
                default=1,
                help_text='Fator de calibracao do sensor esquerdo.',
                verbose_name='Fator de calibracao esquerdo',
            ),
        ),
        migrations.AlterField(
            model_name='machineconfig',
            name='spoke_tension_right_calibration_factor',
            field=models.FloatField(
                default=1,
                help_text='Fator de calibracao do sensor direito.',
                verbose_name='Fator de calibracao direito',
            ),
        ),
        migrations.RunPython(
            reset_hx711_calibration_defaults,
            migrations.RunPython.noop,
        ),
    ]

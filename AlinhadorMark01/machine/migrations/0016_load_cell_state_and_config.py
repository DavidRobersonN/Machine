from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('machine', '0015_machineconfig_pneumatic_cylinder_pins'),
    ]

    operations = [
        migrations.AddField(
            model_name='machineconfig',
            name='load_cell_calibration_factor',
            field=models.FloatField(
                default=-7050,
                help_text='Fator de calibração usado pela tela de célula de carga.',
                verbose_name='Fator de calibração da célula de carga',
            ),
        ),
        migrations.AddField(
            model_name='machinestate',
            name='is_load_cell_reading',
            field=models.BooleanField(default=False),
        ),
        migrations.AddField(
            model_name='machinestate',
            name='load_cell_kg',
            field=models.FloatField(default=0),
        ),
    ]

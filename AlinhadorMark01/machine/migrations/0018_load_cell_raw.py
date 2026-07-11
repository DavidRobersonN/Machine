from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('machine', '0017_load_cell_hx711_pins'),
    ]

    operations = [
        migrations.AddField(
            model_name='machinestate',
            name='load_cell_raw',
            field=models.BigIntegerField(default=0),
        ),
    ]

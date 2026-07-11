from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('machine', '0018_load_cell_raw'),
    ]

    operations = [
        migrations.AddField(
            model_name='machinestate',
            name='load_cell_ready',
            field=models.BooleanField(default=False),
        ),
    ]

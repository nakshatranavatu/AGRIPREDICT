from django.db import models


class State(models.Model):
    name = models.CharField(max_length=100, unique=True)
    state_code = models.IntegerField()

    def __str__(self):
        return self.name


class District(models.Model):
    name = models.CharField(max_length=100)
    district_code = models.IntegerField()
    state = models.ForeignKey(State, on_delete=models.CASCADE)

    class Meta:
        unique_together = ('name', 'state')

    def __str__(self):
        return f"{self.name} ({self.state.name})"


class Crop(models.Model):
    name = models.CharField(max_length=100)
    crop_code = models.IntegerField()
    crop_type = models.CharField(max_length=100)

    class Meta:
        unique_together = ('name', 'crop_type')

    def __str__(self):
        return self.name


class CropProduction(models.Model):
    year = models.CharField(max_length=10)
    season = models.CharField(max_length=50)

    district = models.ForeignKey(District, on_delete=models.CASCADE)
    crop = models.ForeignKey(Crop, on_delete=models.CASCADE)

    area = models.FloatField()
    production = models.FloatField()
    yield_value = models.FloatField()

    def __str__(self):
        return f"{self.crop.name} - {self.year} - {self.district.name}"
class Rainfall(models.Model):
    subdivision = models.CharField(max_length=100)
    year = models.IntegerField()

    jan = models.FloatField(null=True, blank=True)
    feb = models.FloatField(null=True, blank=True)
    mar = models.FloatField(null=True, blank=True)
    apr = models.FloatField(null=True, blank=True)
    may = models.FloatField(null=True, blank=True)
    jun = models.FloatField(null=True, blank=True)
    jul = models.FloatField(null=True, blank=True)
    aug = models.FloatField(null=True, blank=True)
    sep = models.FloatField(null=True, blank=True)
    oct = models.FloatField(null=True, blank=True)
    nov = models.FloatField(null=True, blank=True)
    dec = models.FloatField(null=True, blank=True)

    annual = models.FloatField(null=True, blank=True)

    def __str__(self):
        return f"{self.subdivision} - {self.year}"


class Soil(models.Model):
    district = models.OneToOneField('District', on_delete=models.CASCADE)

    zinc = models.FloatField(null=True)
    iron = models.FloatField(null=True)
    copper = models.FloatField(null=True)
    manganese = models.FloatField(null=True)
    boron = models.FloatField(null=True)
    sulfur = models.FloatField(null=True)

    def __str__(self):
        return f"Soil Data - {self.district.name}"
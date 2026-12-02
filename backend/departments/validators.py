import re
from datetime import date

from django.core.exceptions import ValidationError


def validate_ten_digits(value):
    if not re.fullmatch(r"\d{10}", value or ""):
        raise ValidationError("Enter exactly 10 digits (numbers only).")


def validate_not_future(value):
    if value > date.today():
        raise ValidationError("Date cannot be in the future.")

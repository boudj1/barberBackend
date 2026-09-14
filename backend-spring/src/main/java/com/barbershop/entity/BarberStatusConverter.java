package com.barbershop.entity;

import javax.persistence.AttributeConverter;
import javax.persistence.Converter;

@Converter(autoApply = true)
public class BarberStatusConverter implements AttributeConverter<BarberStatus, String> {

    @Override
    public String convertToDatabaseColumn(BarberStatus attribute) {
        return attribute == null ? null : attribute.getValue();
    }

    @Override
    public BarberStatus convertToEntityAttribute(String dbData) {
        return dbData == null ? null : BarberStatus.fromValue(dbData);
    }
}

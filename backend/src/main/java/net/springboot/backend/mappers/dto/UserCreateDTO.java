package net.springboot.backend.mappers.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UserCreateDTO {
    private String reference;
    private String fullName;
    private String email;
    private String phone;
    private String gender;
    private String Photo_type;
    private String description;
    // private String profilePictureUrl;
    private Double totalPrice;
    private Double advance;
}

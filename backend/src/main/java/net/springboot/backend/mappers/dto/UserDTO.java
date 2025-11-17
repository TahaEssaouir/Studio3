package net.springboot.backend.mappers.dto;

import lombok.Getter;
import lombok.Setter;

import java.util.Date;


@Getter
@Setter
public class UserDTO {
    private Long id;
    private String reference;
    private String fullName;
    private String email;
    private String phone;
    private String gender;
    private String Photo_type;
    private String description;
 //   private String profilePictureUrl;
    private Double totalPrice;
    private Double advance;
    private Double remaining;
    private Date createdAt;
}


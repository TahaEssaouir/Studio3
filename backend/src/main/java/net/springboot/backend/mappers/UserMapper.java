package net.springboot.backend.mappers;

import net.springboot.backend.dao.entities.User;
import net.springboot.backend.mappers.dto.UserCreateDTO;
import net.springboot.backend.mappers.dto.UserDTO;
import org.springframework.stereotype.Component;

@Component
public class UserMapper {

    // Convertir User -> UserDTO
    public UserDTO toDTO(User user) {
        if (user == null) return null;

        UserDTO dto = new UserDTO();
        dto.setId(user.getId());
        dto.setReference(user.getReference());
        dto.setFullName(user.getFullName());
        dto.setEmail(user.getEmail());
        dto.setPhone(user.getPhone());
        dto.setGender(user.getGender());
        dto.setPhoto_type(user.getPhoto_type());
        dto.setDescription(user.getDescription());
      //  dto.setProfilePictureUrl(user.getProfilePictureUrl());
        dto.setTotalPrice(user.getTotalPrice());
        dto.setAdvance(user.getAdvance());
        dto.setRemaining(user.getRemaining());
        dto.setCreatedAt(user.getCreatedAt());
        return dto;
    }


    // Convertir UserCreateDTO -> User
    public User toEntity(UserCreateDTO dto) {
        if (dto == null) return null;

        User user = new User();
        user.setReference(dto.getReference());
        user.setFullName(dto.getFullName());
        user.setEmail(dto.getEmail());
        user.setPhone(dto.getPhone());
        user.setGender(dto.getGender());
        user.setPhoto_type(dto.getPhoto_type());
        user.setDescription(dto.getDescription());
     //   user.setProfilePictureUrl(dto.getProfilePictureUrl());
        user.setTotalPrice(dto.getTotalPrice());
        user.setAdvance(dto.getAdvance());
        return user;
    }
}

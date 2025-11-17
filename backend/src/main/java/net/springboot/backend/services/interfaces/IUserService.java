package net.springboot.backend.services.interfaces;

import net.springboot.backend.mappers.dto.UserCreateDTO;
import net.springboot.backend.mappers.dto.UserDTO;

import java.util.List;

public interface IUserService {

    UserDTO addUser(UserCreateDTO userDTO);
    List<UserDTO> getAllUsers();
    UserDTO getUserById(Long id);
    void deleteUser(Long id);
    UserDTO updateUser(Long id, UserCreateDTO userDTO);
    // ✅ Corrections : toutes les recherches renvoient une liste
    List<UserDTO> getByFullName(String fullName);
    List<UserDTO> getByEmail(String email);
    List<UserDTO> getByPhone(String phone);
}
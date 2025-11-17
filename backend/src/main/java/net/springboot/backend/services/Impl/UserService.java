package net.springboot.backend.services.Impl;

import net.springboot.backend.dao.entities.User;
import net.springboot.backend.dao.repository.UserRepository;
import net.springboot.backend.mappers.UserMapper;
import net.springboot.backend.mappers.dto.UserCreateDTO;
import net.springboot.backend.mappers.dto.UserDTO;
import net.springboot.backend.services.interfaces.IUserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;


import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class UserService implements IUserService {

    @Autowired
    private UserRepository userRepository;
    @Autowired
    private UserMapper userMapper;
//    @Autowired
//    private UserWithReceiptMapper userWithReceiptMapper;

    @Override
    public UserDTO addUser(UserCreateDTO userDTO) {
        User user = new User();
        user.setReference(userDTO.getReference());
        user.setFullName(userDTO.getFullName());
        user.setEmail(userDTO.getEmail());
        user.setPhone(userDTO.getPhone());
        user.setGender(userDTO.getGender());

        user.setPhoto_type(userDTO.getPhoto_type());
        user.setDescription(userDTO.getDescription());
        user.setTotalPrice(userDTO.getTotalPrice());
        user.setAdvance(userDTO.getAdvance());
      //  user.setProfilePictureUrl(userDTO.getProfilePictureUrl());

        // 🔎 Vérification email
        boolean emailExists = userRepository.findAll()
                .stream()
                .anyMatch(u -> u.getEmail().equalsIgnoreCase(user.getEmail()));
        if (emailExists) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cet email existe déjà !");
        }

        // 🔎 Vérification téléphone
        boolean phoneExists = userRepository.findAll()
                .stream()
                .anyMatch(u -> u.getPhone().equals(user.getPhone()));
        if (phoneExists) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Ce numéro est déjà utilisé !");
        }

        User saved = userRepository.save(user);
        return userMapper.toDTO(saved);
    }

    @Override
    public List<UserDTO> getAllUsers() {
        return userRepository.findAll()
                .stream()
                .map(userMapper::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    public UserDTO getUserById(Long id) {
        Optional<User> user = userRepository.findById(id);
        return user.map(userMapper::toDTO)
                .orElseThrow(() -> new RuntimeException("Client introuvable avec id = " + id));
    }

    @Override
    public void deleteUser(Long id) {
        if (!userRepository.existsById(id)) {
            throw new RuntimeException("Client introuvable avec id = " + id);
        }
        userRepository.deleteById(id);
    }

    @Override
    public UserDTO updateUser(Long id, UserCreateDTO userDTO) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Client introuvable avec id = " + id));

        User existingByPhone = userRepository.findByPhone(userDTO.getPhone());
        if (existingByPhone != null && !existingByPhone.getId().equals(id)) {
            throw new RuntimeException("Ce numéro est déjà utilisé par un autre client !");
        }

        user.setReference(userDTO.getReference());
        user.setFullName(userDTO.getFullName());
        user.setEmail(userDTO.getEmail());
        user.setPhone(userDTO.getPhone());
        user.setGender(userDTO.getGender());
        user.setPhoto_type(userDTO.getPhoto_type());
        user.setDescription(userDTO.getDescription());
      //  user.setProfilePictureUrl(userDTO.getProfilePictureUrl());
        user.setTotalPrice(userDTO.getTotalPrice());
        user.setAdvance(userDTO.getAdvance());

        User updated = userRepository.save(user);
        return userMapper.toDTO(updated);
    }

    // 🔍 Recherche partielle par nom
    @Override
    public List<UserDTO> getByFullName(String fullName) {
        return userRepository.findByFullNameContainingIgnoreCase(fullName)
                .stream()
                .map(userMapper::toDTO)
                .collect(Collectors.toList());
    }

    // 🔍 Recherche partielle par email
    @Override
    public List<UserDTO> getByEmail(String email) {
        return userRepository.findByEmailContainingIgnoreCase(email)
                .stream()
                .map(userMapper::toDTO)
                .collect(Collectors.toList());
    }

    // 🔍 Recherche partielle par téléphone
    @Override
    public List<UserDTO> getByPhone(String phone) {
        return userRepository.findByPhoneContaining(phone)
                .stream()
                .map(userMapper::toDTO)
                .collect(Collectors.toList());
    }

}

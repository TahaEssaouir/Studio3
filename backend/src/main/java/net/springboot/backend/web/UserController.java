package net.springboot.backend.web;

import net.springboot.backend.mappers.dto.UserCreateDTO;
import net.springboot.backend.mappers.dto.UserDTO;
import net.springboot.backend.services.interfaces.IUserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/users")
@CrossOrigin(origins = "*") // utile si tu as un front React/Flutter
public class UserController {

    @Autowired
    private IUserService userService;

    // ➕ Ajouter un client
    @PostMapping("/add")
    public ResponseEntity<UserDTO> addUser(@RequestBody UserCreateDTO userDTO) {
        UserDTO savedUser = userService.addUser(userDTO);
        return ResponseEntity.ok(savedUser);
    }

    // 📋 Lister tous les clients
    @GetMapping
    public ResponseEntity<List<UserDTO>> getAllUsers() {
        List<UserDTO> users = userService.getAllUsers();
        return ResponseEntity.ok(users);
    }

    // 🔍 Récupérer un client par id
    @GetMapping("/{id}")
    public ResponseEntity<UserDTO> getUserById(@PathVariable Long id) {
        UserDTO user = userService.getUserById(id);
        return ResponseEntity.ok(user);
    }

    // 🗑️ Supprimer un client
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteUser(@PathVariable Long id) {
        userService.deleteUser(id);
        return ResponseEntity.noContent().build();
    }

    // ✏️ Modifier un client existant
    @PutMapping("/{id}")
    public ResponseEntity<UserDTO> updateUser(@PathVariable Long id, @RequestBody UserCreateDTO userDTO) {
        return ResponseEntity.ok(userService.updateUser(id, userDTO));
    }


    // 🔍 Recherches partielles
    @GetMapping("/fullname/{fullName}")
    public ResponseEntity<List<UserDTO>> getByFullName(@PathVariable String fullName) {
        return ResponseEntity.ok(userService.getByFullName(fullName));
    }

    @GetMapping("/email/{email}")
    public ResponseEntity<List<UserDTO>> getByEmail(@PathVariable String email) {
        return ResponseEntity.ok(userService.getByEmail(email));
    }

    @GetMapping("/phone/{phone}")
    public ResponseEntity<List<UserDTO>> getByPhone(@PathVariable String phone) {
        return ResponseEntity.ok(userService.getByPhone(phone));
    }
}

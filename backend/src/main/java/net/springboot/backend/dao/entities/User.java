package net.springboot.backend.dao.entities;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.*;

import java.util.Date;

@Entity
@Table(name ="users")
@AllArgsConstructor @NoArgsConstructor @Getter @Setter @ToString
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Reference is required")
    private String reference;

    @NotBlank(message = "FullName is required")
    private String fullName;

    @NotBlank(message = "Email is required")
    @Column(unique = true, nullable = false)
    private String email;

    @NotBlank(message = "Phone is required")
    private String phone;

    private String gender;             // "Homme" / "Femme" (optionnel pour les séances)
    private String Photo_type;
    private String description;

    //private String profilePictureUrl;
    private Double totalPrice; // Montant total du shooting
    private Double advance;    // Montant payé à l’avance
    private Double remaining;  // Calcul automatique : total - avance

    @Temporal(TemporalType.TIMESTAMP)
    private java.util.Date createdAt;  // 🕒 Date d’ajout du client
    @PrePersist
    protected void onCreate() {
        createdAt = new Date();
    }


    @PreUpdate
    protected void calculateRemaining() {
        if (totalPrice != null && advance != null) {
            remaining = totalPrice - advance;
        } else if (totalPrice != null) {
            remaining = totalPrice;
        } else {
            remaining = 0.0;
        }
    }


}

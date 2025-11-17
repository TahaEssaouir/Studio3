//package net.springboot.studio3_photo.mappers;
//
//import net.springboot.studio3_photo.dao.entities.Receipt;
//import net.springboot.studio3_photo.dao.entities.User;
//import net.springboot.studio3_photo.mappers.dto.UserWithReceiptDTO;
//import org.springframework.stereotype.Component;
//
//import java.util.Comparator;
//
//@Component
//public class UserWithReceiptMapper {
//
//    public UserWithReceiptDTO toDTO(User user) {
//        if (user == null) return null;
//        UserWithReceiptDTO dto = new UserWithReceiptDTO();
//        dto.setId(user.getId());
//        dto.setReference(user.getReference());
//        dto.setFullName(user.getFullName());
//        dto.setEmail(user.getEmail());
//        dto.setPhone(user.getPhone());
//        dto.setGender(user.getGender());
//        dto.setProfilePictureUrl(user.getProfilePictureUrl());
//        dto.setCreatedAt(user.getCreatedAt());
//
//        // Récupère le dernier reçu s’il existe
//        if (user.getReceipts() != null && !user.getReceipts().isEmpty()) {
//            Receipt latest = user.getReceipts().stream()
//                    .max(Comparator.comparing(Receipt::getCreatedAt))
//                    .orElse(null);
//            if (latest != null) {
//                dto.setTotalPrice(latest.getTotalPrice());
//                dto.setAdvance(latest.getAdvance());
//                dto.setRest(latest.getRest());
//            }
//        }
//
//        return dto;
//    }
//}
package com.example.backend.security.services;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import javax.mail.MessagingException;
import javax.mail.internet.MimeMessage; // <-- important : javax, pas jakarta
import java.time.LocalDate;

@Service
public class EmailService {

    @Autowired
    private JavaMailSender mailSender;

    public void sendGardeNotification(String to, LocalDate date, String service) throws MessagingException {
        MimeMessage message = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

        helper.setTo(to);
        helper.setSubject("Nouvelle Garde Assignée");
        helper.setFrom("fatmasayedi506@gmail.com");

        String htmlContent = "<html><body>" +
                "<h2 style='color: #2c3e50;'>Nouvelle Garde</h2>" +
                "<p>Bonjour,</p>" +
                "<p>Vous avez été <strong>assigné à une garde</strong> :</p>" +
                "<ul>" +
                "<li><strong>Date :</strong> " + date + "</li>" +
                "<li><strong>Service :</strong> " + service + "</li>" +
                "</ul>" +
                "<p>Merci de bien vouloir confirmer votre disponibilité.</p>" +
                "<br><p>Cordialement,<br>L’équipe de planification</p>" +
                "</body></html>";

        helper.setText(htmlContent, true);

        mailSender.send(message);
    }

    public void sendGardeCancellationNotification(String toEmail, LocalDate date, String service) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(toEmail);
        message.setSubject("Annulation de votre garde");
        message.setText("Bonjour,\n\nVotre garde du " + date.toString() +
                " pour le service " + service + " a été annulée.\n\nCordialement,\nL'équipe administrative");

        mailSender.send(message);
    }
}

package com.example.backend.security.jwt;

import java.io.IOException;

import javax.servlet.FilterChain;
import javax.servlet.ServletException;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.util.StringUtils;
import org.springframework.web.filter.OncePerRequestFilter;

import com.example.backend.security.services.UserDetailsServiceImpl;

// AuthTokenFilter est une classe qui intercepte chaque requête HTTP pour vérifier la validité du JWT
public class AuthTokenFilter extends OncePerRequestFilter {
  @Autowired
  private JwtUtils jwtUtils;

  @Autowired
  private UserDetailsServiceImpl userDetailsService;

  // Logger pour afficher les erreurs dans la console
  private static final Logger logger = LoggerFactory.getLogger(AuthTokenFilter.class);


  // Cette méthode est exécutée pour chaque requête HTTP
  @Override
  protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
      throws ServletException, IOException {
    try {
      // 1️⃣ Extraire le token JWT de l'en-tête Authorization
      String jwt = parseJwt(request);

      // 2️⃣ Vérifier si le token est valide
      if (jwt != null && jwtUtils.validateJwtToken(jwt)) {

        // 3️⃣ Extraire le nom d'utilisateur du token
        String username = jwtUtils.getUserNameFromJwtToken(jwt);

        // 4️⃣ Charger l'utilisateur depuis la base de données
        UserDetails userDetails = userDetailsService.loadUserByUsername(username);

        // 5️⃣ Créer l'objet d'authentification avec les rôles de l'utilisateur
        UsernamePasswordAuthenticationToken authentication =
            new UsernamePasswordAuthenticationToken(
                userDetails,
                null,// Les credentials sont null car le token est déjà vérifié
                userDetails.getAuthorities());

        // 6️⃣ Ajouter des détails sur la requête
        authentication.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));

        // 7️⃣ Mettre à jour le contexte de sécurité avec l'utilisateur authentifié
        SecurityContextHolder.getContext().setAuthentication(authentication);
      }
    } catch (Exception e) {
      logger.error("Cannot set user authentication: {}", e);
    }
    // Passer à l'étape suivante dans la chaîne de filtres
    filterChain.doFilter(request, response);
  }

  // Méthode pour extraire le JWT de l'en-tête Authorization
  private String parseJwt(HttpServletRequest request) {
    String headerAuth = request.getHeader("Authorization");

    // Vérifie si l'en-tête contient un token et commence par "Bearer "
    if (StringUtils.hasText(headerAuth) && headerAuth.startsWith("Bearer ")) {
      // Retourne uniquement le token en supprimant "Bearer "
      return headerAuth.substring(7, headerAuth.length());
    }

    return null;// Si aucun token n'est trouvé, retourne null
  }
}

import React, { Component } from "react";
import Form from "react-validation/build/form";
import Input from "react-validation/build/input";
import CheckButton from "react-validation/build/button";

import AuthService from "../services/auth.service";

import { withRouter } from '../common/with-router';

import adminImg from "../assets/images/admin.jpg";
import banner from "../assets/images/banner.png";
const required = value => {
  if (!value) {
    return (
      <div className="alert alert-danger" role="alert">
        This field is required!
      </div>
    );
  }
};

class Login extends Component {
  constructor(props) {
    super(props);
    this.handleLogin = this.handleLogin.bind(this);
    this.onChangeUsername = this.onChangeUsername.bind(this);
    this.onChangePassword = this.onChangePassword.bind(this);

    this.state = {
      username: "",
      password: "",
      loading: false,
      message: ""
    };
  }

  onChangeUsername(e) {
    this.setState({
      username: e.target.value
    });
  }

  onChangePassword(e) {
    this.setState({
      password: e.target.value
    });
  }

  handleLogin(e) {
    e.preventDefault();

    this.setState({
      message: "",
      loading: true
    });

    this.form.validateAll();

    if (this.checkBtn.context._errors.length === 0) {
      AuthService.login(this.state.username, this.state.password).then(
        () => {
          // Récupérer l'utilisateur courant
        const currentUser = AuthService.getCurrentUser();
        
        // Vérifier les rôles et rediriger en conséquence
        if (currentUser) {
          if (currentUser.roles.includes("ROLE_ADMIN")) {
            this.props.router.navigate("/admin");
          } else if (currentUser.roles.includes("ROLE_MODERATOR")) {
            this.props.router.navigate("/mod");
          } else if (currentUser.roles.includes("ROLE_USER")) {
            this.props.router.navigate("/user");
          } else {
            // Redirection par défaut si aucun rôle ne correspond
            this.props.router.navigate("/profile");
          }
        }
          window.location.reload();
        },
        error => {
          const resMessage =
            (error.response &&
              error.response.data &&
              error.response.data.message) ||
            error.message ||
            error.toString();

          this.setState({
            loading: false,
            message: resMessage
          });
        }
      );
    } else {
      this.setState({
        loading: false
      });
    }
  }

  render() {
    return (
      <div className="mainLoginPage">
        <div className="leftside">
          <img src={banner} alt="banner" />
        </div>
        <div className="rightside">
          <h1>Connexion</h1>

          <div className="Profileimg">
            <img src={adminImg} alt="profile" />
          </div>

          <Form
            onSubmit={this.handleLogin}
            ref={c => {
              this.form = c;
            }}
          >
            <h3>Nom d'utilisateur</h3>
            <Input
              type="text"
              name="username"
              value={this.state.username}
              onChange={this.onChangeUsername}
              validations={[required]}
              className="form-input" // Ajoutez une classe si nécessaire
            />

            <h3>Mot de passe</h3>
            <Input
              type="password"
              name="password"
              value={this.state.password}
              onChange={this.onChangePassword}
              validations={[required]}
              className="form-input" // Ajoutez une classe si nécessaire
            />

            <button type="submit" disabled={this.state.loading}>
              {this.state.loading ? (
                <span>
                  <span className="spinner-border spinner-border-sm"></span> Chargement...
                </span>
              ) : "Valider"}
            </button>

            {this.state.message && (
              <div className="form-group">
                <div className="alert alert-danger" role="alert">
                  {this.state.message}
                </div>
              </div>
            )}

            <CheckButton
              style={{ display: "none" }}
              ref={c => {
                this.checkBtn = c;
              }}
            />
          </Form>
        </div>
      </div>
    );
  }
}


export default withRouter(Login);
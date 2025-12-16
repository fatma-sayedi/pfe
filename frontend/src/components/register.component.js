import React, { Component } from "react";
import Form from "react-validation/build/form";
import Input from "react-validation/build/input";
import CheckButton from "react-validation/build/button";
import { isEmail } from "validator";

import AuthService from "../services/auth.service";
import adminImg from "../assets/images/admin.jpg";
import banner from "../assets/images/banner.png";


const SPECIALITIES = [
  "Cardiologie",
  "Pédiatrie",
  "Radiologie",
  "Chirurgie",
  "Médecine générale",
  "Urgences"
];

const required = value => {
  if (!value) {
    return (
      <div className="alert alert-danger" role="alert">
        This field is required!
      </div>
    );
  }
};

const email = value => {
  if (!isEmail(value)) {
    return (
      <div className="alert alert-danger" role="alert">
        This is not a valid email.
      </div>
    );
  }
};

const vusername = value => {
  if (value.length < 3 || value.length > 20) {
    return (
      <div className="alert alert-danger" role="alert">
        The username must be between 3 and 20 characters.
      </div>
    );
  }
};

const vpassword = value => {
  if (value.length < 6 || value.length > 40) {
    return (
      <div className="alert alert-danger" role="alert">
        The password must be between 6 and 40 characters.
      </div>
    );
  }
};

// Validation pour Speciality
const vspeciality = value => {
  if (!value) {
    return (
      <div className="alert alert-danger" role="alert">
        Speciality is required!
      </div>
    );
  }
};

export default class Register extends Component {
  constructor(props) {
    super(props);
    this.handleRegister = this.handleRegister.bind(this);
    this.onChangeUsername = this.onChangeUsername.bind(this);
    this.onChangeEmail = this.onChangeEmail.bind(this);
    this.onChangePassword = this.onChangePassword.bind(this);
    this.onChangeSpeciality = this.onChangeSpeciality.bind(this);

    this.state = {
      username: "",
      email: "",
      password: "",
      speciality: "",
      successful: false,
      message: ""
    };
  }

  onChangeUsername(e) {
    this.setState({
      username: e.target.value
    });
  }

  onChangeEmail(e) {
    this.setState({
      email: e.target.value
    });
  }

  onChangePassword(e) {
    this.setState({
      password: e.target.value
    });
  }

  onChangeSpeciality(e) {
    this.setState({
      speciality: e.target.value
    });
  }

  handleRegister(e) {
    e.preventDefault();

    this.setState({
      message: "",
      successful: false
    });

    this.form.validateAll();

    if (this.checkBtn.context._errors.length === 0) {
      AuthService.register(
        this.state.username,
        this.state.email,
        this.state.password,
        this.state.speciality // Ajout de la spécialité ici
      ).then(
        response => {
          this.setState({
            message: response.data.message,
            successful: true
          });
        },
        error => {
          const resMessage =
            (error.response &&
              error.response.data &&
              error.response.data.message) ||
            error.message ||
            error.toString();

          this.setState({
            successful: false,
            message: resMessage
          });
        }
      );
    }
  }

  render() {
    return (
      <div className="mainLoginPage">
        <div className="leftside">
          <h2>Rejoignez notre communauté médicale</h2>
           
          <img src={banner} alt="banner" />
        </div>
        <div className="rightside">
          <h1>Inscription</h1>

          <div className="Profileimg">
            <img src={adminImg} alt="profile" />
          </div>

          <Form
            onSubmit={this.handleRegister}
            ref={c => {
              this.form = c;
            }}
          >
            {!this.state.successful && (
              <div>
                <h3>Nom d'utilisateur</h3>
                <Input
                  type="text"
                  name="username"
                  value={this.state.username}
                  onChange={this.onChangeUsername}
                  validations={[required, vusername]}
                  className="form-input"
                />

                <h3>Email</h3>
                <Input
                  type="text"
                  name="email"
                  value={this.state.email}
                  onChange={this.onChangeEmail}
                  validations={[required, email]}
                  className="form-input"
                />

                <h3>Mot de passe</h3>
                <Input
                  type="password"
                  name="password"
                  value={this.state.password}
                  onChange={this.onChangePassword}
                  validations={[required, vpassword]}
                  className="form-input"
                />

                <h3>Spécialité</h3>
                <select
                  className="form-input"
                  name="speciality"
                  value={this.state.speciality}
                  onChange={this.onChangeSpeciality}
                  required
                >
                  <option value="">Select a speciality</option>
                  {SPECIALITIES.map((spec, index) => (
                    <option key={index} value={spec}>
                      {spec}
                    </option>
                  ))}
                </select>

                <button type="submit" disabled={this.state.loading}>
                  {this.state.loading ? (
                    <span>
                      <span className="spinner-border spinner-border-sm"></span> Chargement...
                    </span>
                  ) : "S'inscrire"}
                </button>
                <div className="login-link">
                Déjà un compte? <a href="/login">Connectez-vous</a>
              </div>
              </div>
              
            )}

            {this.state.message && (
              <div className="form-group">
                <div
                  className={
                    this.state.successful
                      ? "alert alert-success"
                      : "alert alert-danger"
                  }
                  role="alert"
                >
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


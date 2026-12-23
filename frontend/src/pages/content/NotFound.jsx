import Slider from "../../components/Slider";
import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Image,
  TitleBar,
  Rich,
  Gallery,
  Modal,
  Button,
  Expand,
  Carousel,
} from "../../components/Common";
import { Form } from "../../components/Forms";
import { ContactCards, Social } from "../../layouts/SiteLayout";
import { api } from "../../services/api";
import { publicLink, asset } from "../../utils/urls";
export function NotFound() {
  return (
    <div
      className="error-container"
      style={{ backgroundImage: `url("${asset("images/404.png")}")` }}
    >
      <div className="error-content">
        <h1>404</h1>
        <h2>Page Not Found</h2>
        <p>
          We're sorry, the page you requested could not be found.
          <br />
          Please go back to the homepage.
        </p>
        <Link to="/">Go Home</Link>
      </div>
    </div>
  );
}



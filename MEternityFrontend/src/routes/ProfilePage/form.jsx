import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import {
  Box,
  Typography,
  Divider,
  TextField,
  Button,
  useTheme,
} from "@mui/material";
import GoogleButton from "../../components/socialsButton/GoogleButton";
import StravaButton from "../../components/socialsButton/StravaButton";
import { useAuth } from "@/hooks/AuthProvider";
import { Toaster, toast } from "react-hot-toast";
import StravaAPIService from "@/services/StravaAPIService";
import { useGoogleLogin } from "@react-oauth/google";
import GoogleAPIService from "@/services/GoogleAPIService";
import APIDataService from "@/services/APIDataService";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { tokens } from "../theme";
import { Button as ShadcnButton } from "@/components/ui/button";
import { CheckCircle2, XCircle } from "lucide-react";
import CryptoJS from "crypto-js";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ring } from "ldrs";
import AuthAPIService from "@/services/AuthAPIService";
import PasswordValidator from "@/components/passwordValidator";
import checkPassword from "@/utils/passwordChecker";
import UpdateSettingsButton from "@/components/updateSettingsButton";

export default function ProfileSettings() {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();
  const { logout, user, googleConnect, setUser } = useAuth();

  //state for settings form
  const [newSettings, setNewSettings] = useState({
    username: "",
    age: user.age,
    weight: user.weight,
    height: user.height,
  });

  //state for password settins form
  const [newPassword, setNewPassword] = useState({
    currentPassword: "",
    newPassword: "",
    repeatPassword: "",
  });

  const [isLoading, setIsLoading] = useState(false);
  ring.register();

  //confirmation in update settigns dialog
  const handleUpdateConfirm = async () => {
    const data = {
      email: user.email,
      newSettings: newSettings,
    };

    try {
      const response = await APIDataService.updateUserSetting(data);
      if (Object.keys(response.data).length !== 0) {
        setUser(response.data);
        toast.success("Settings updated!");
      } else {
        toast.error("Something went wrong. Try again later!");
      }
    } catch (e) {
      console.log(e);
      toast.error("Something went wrong. Try again later!");
    }
  };

  //confirmation in update password
  const handleUpdatePassword = async () => {
    const data = {
      email: user.email,
      newPassword: CryptoJS.SHA256(newPassword.newPassword).toString(
        CryptoJS.enc.Base64
      ),
    };

    try {
      const response = await APIDataService.updateUserPassword(data);
      if (Object.keys(response.data).length !== 0) {
        setUser(response.data);
        logout();
        toast.success("Password updated!");
      } else {
        toast.error("Something went wrong. Try again later!");
      }
    } catch (e) {
      console.log(e);
      toast.error("Something went wrong. Try again later!");
    }
  };

  //Strava OAuth flow
  const stravaConnect = () => {
    StravaAPIService.redirectConnect();
  };

  //GoogleConnect
  const handleGoogleConnect = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      try {
        const response = await GoogleAPIService.getGoogleData(tokenResponse);
        try {
          const anotherResponse = await APIDataService.getByGmail(
            response.data.email
          );
          if (anotherResponse.data === "Null") {
            googleConnect(response.data);
          } else {
            toast.error("This gmail is already linked with another account!");
          }
        } catch (e) {
          console.log(e);
          toast.error("Something went wrong. Try again later!");
        }
      } catch (e) {
        console.log(e);
        toast.error("Something went wrong. Try again later!");
      }
    },
  });

  useEffect(() => {
    console.log(newPassword);
  });

  const handleGetCredentials = async () => {
    setIsLoading(true);
    const data = {
      email: user.email,
    };
    try {
      const response = await AuthAPIService.initialise(data);
      if (Object.keys(response.data) !== 0) {
        setUser(response.data);
        setTimeout(setIsLoading, 2000, false);
      } else {
        toast.error("Something went wrong. Try again later!");
        setTimeout(setIsLoading, 2000, false);
      }
    } catch (e) {
      console.log(e);
      toast.error("Something went wrong. Try again later!");
    }
  };

  return (
    <>
      <Toaster position="top-center" toastOptions={{ duration: 2000 }} />
      <Box
        sx={{
          maxWidth: 1200,
          width: "100%",
          p: 3,
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
        }}
      >
        {/* Profile Setting Section */}
        <Typography
          variant="h3"
          component="h1"
          gutterBottom
          sx={{ textAlign: "left", fontSize: "2.2rem" }}
        >
          Profile Setting
        </Typography>
        <Typography
          variant="subtitle1"
          gutterBottom
          sx={{ textAlign: "left", fontSize: "1.25rem" }}
        >
          Edit your profile here
        </Typography>
        <Divider sx={{ my: 2, width: "100%" }} />

        {/* Form for Profile Settings */}
        <Box component="form" noValidate sx={{ mt: 1, width: "100%" }}>
          {/* Username Field */}
          <Typography variant="subtitle1" sx={{ fontSize: "1.1rem" }}>
            Username
          </Typography>
          <div className="flex">
            <TextField
              size="small"
              fullWidth
              variant="outlined"
              margin="normal"
              {...register("username")}
              defaultValue={user.username}
              error={!!errors.username}
              helperText={errors.username?.message}
              sx={{
                width: "80%",
                marginTop: 1,
                marginBottom: 2,
                marginRight: 3,
              }}
              onChange={(event) =>
                setNewSettings({ ...newSettings, username: event.target.value })
              }
            />
            <UpdateSettingsButton
              content="Update Username"
              current={user.username}
              new={newSettings.username}
              disabled={
                newSettings.username.length === 0 ||
                newSettings.username === user.username
              }
              height="40px"
              for="username"
            />
          </div>

          {/* Age Field */}
          <Typography variant="subtitle1" sx={{ fontSize: "1.1rem" }}>
            Age
          </Typography>
          <div className="flex">
            <TextField
              size="small"
              fullWidth
              variant="outlined"
              margin="normal"
              type="number"
              {...register("age")}
              defaultValue={user.age}
              error={!!errors.age}
              helperText={errors.age?.message}
              sx={{
                width: "80%",
                marginTop: 1,
                marginBottom: 2,
                marginRight: 3,
              }}
              onChange={(event) =>
                setNewSettings({ ...newSettings, age: event.target.value })
              }
            />
            <UpdateSettingsButton
              content="Update Age"
              current={user.age}
              new={newSettings.age}
              disabled={
                newSettings.age.length === 0 || newSettings.age == user.age
              }
              height="35px"
              for="age"
            />
          </div>

          {/* Weight Field */}
          <Typography variant="subtitle1" sx={{ fontSize: "1.1rem" }}>
            Weight (kg)
          </Typography>
          <div className="flex">
            <TextField
              size="small"
              fullWidth
              variant="outlined"
              margin="normal"
              type="number"
              {...register("weight")}
              defaultValue={user.weight}
              error={!!errors.weight}
              helperText={errors.weight?.message}
              sx={{
                width: "80%",
                marginTop: 1,
                marginBottom: 2,
                marginRight: 3,
              }}
              onChange={(event) =>
                setNewSettings({ ...newSettings, weight: event.target.value })
              }
            />
            <UpdateSettingsButton
              content="Update weight"
              current={user.weight}
              new={newSettings.weight}
              disabled={
                newSettings.weight.length === 0 ||
                newSettings.weight == user.weight
              }
              height="35px"
              for="weight"
            />
          </div>

          {/* Height Field */}
          <Typography variant="subtitle1" sx={{ fontSize: "1.1rem" }}>
            Height (cm)
          </Typography>
          <div className="flex">
            <TextField
              size="small"
              fullWidth
              variant="outlined"
              margin="normal"
              type="number"
              {...register("height")}
              defaultValue={user.height}
              error={!!errors.height}
              helperText={errors.height?.message}
              sx={{ width: "80%", marginTop: 1, marginRight: 3 }}
              onChange={(event) =>
                setNewSettings({ ...newSettings, height: event.target.value })
              }
            />
            <UpdateSettingsButton
              content="Update height"
              current={user.height}
              new={newSettings.height}
              disabled={
                newSettings.height.length === 0 ||
                newSettings.height == user.height
              }
              height="35px"
              for="height"
            />
          </div>
        </Box>

        <Divider sx={{ my: 2, width: "100%" }} />

        {/* Change Password Section */}
        <Typography
          variant="h3"
          component="h1"
          gutterBottom
          sx={{ textAlign: "left", fontSize: "2.0rem" }}
        >
          Change Password
        </Typography>

        {/* Form for Change Password */}
        <Box component="form" noValidate sx={{ width: "100%" }}>
          {/* Current Password Field */}
          <Typography variant="subtitle1" sx={{ fontSize: "1.1rem" }}>
            Current Password
          </Typography>
          <TextField
            size="small"
            fullWidth
            variant="outlined"
            margin="normal"
            type="password"
            {...register("currentPassword")}
            error={!!errors.currentPassword}
            helperText={errors.currentPassword?.message}
            sx={{ width: "90%", marginTop: 1, marginBottom: 2 }}
            onChange={(event) =>
              setNewPassword({
                ...newPassword,
                currentPassword: event.target.value,
              })
            }
          />

          {/* New Password Field */}
          <Typography variant="subtitle1" sx={{ fontSize: "1.1rem" }}>
            New Password
          </Typography>
          <TextField
            size="small"
            fullWidth
            variant="outlined"
            margin="normal"
            type="password"
            {...register("newPassword")}
            error={!!errors.newPassword}
            helperText={errors.newPassword?.message}
            sx={{ width: "90%", marginTop: 1, marginBottom: 2 }}
            onChange={(event) =>
              setNewPassword({
                ...newPassword,
                newPassword: event.target.value,
              })
            }
          />
          <PasswordValidator newPassword={newPassword.newPassword} />

          {/* Confirm New Password Field */}
          <Typography variant="subtitle1" sx={{ fontSize: "1.1rem" }}>
            Confirm New Password
          </Typography>
          <TextField
            size="small"
            fullWidth
            variant="outlined"
            margin="normal"
            type="password"
            {...register("confirmNewPassword")}
            error={!!errors.confirmNewPassword}
            helperText={errors.confirmNewPassword?.message}
            sx={{ width: "90%", marginTop: 1, marginBottom: 2 }}
            onChange={(event) =>
              setNewPassword({
                ...newPassword,
                repeatPassword: event.target.value,
              })
            }
          />

          {newPassword.repeatPassword.length ===
          0 ? null : newPassword.newPassword === newPassword.repeatPassword ? (
            <div className="flex align-center mb-3">
              <Typography
                level="body-sm"
                sx={{ fontSize: "0.8rem", paddingTop: "2px" }}
                color={"#0e8a37"}
              >
                Password matches
              </Typography>
              <CheckCircle2 className="ml-5 w-4" style={{ color: "#0e8a37" }} />
            </div>
          ) : (
            <div className="flex align-center mb-3">
              <Typography
                level="body-sm"
                sx={{ fontSize: "0.8rem", paddingTop: "2px" }}
                color={"#750e0e"}
              >
                Password does not match
              </Typography>

              <XCircle className="ml-5 w-4" style={{ color: "#750e0e" }} />
            </div>
          )}

          {/* Update Password Button */}
          <Dialog>
            <DialogTrigger asChild>
              <Button
                variant="contained"
                sx={{
                  mt: 1,
                  mb: 1,
                  width: "202px",
                  backgroundColor: "rgb(205, 213, 224)",
                  color: "rgb(32, 41, 58)",
                }}
                disabled={
                  newPassword.repeatPassword.length === 0 ||
                  newPassword.currentPassword.length === 0 ||
                  !checkPassword(newPassword.newPassword) ||
                  newPassword.newPassword !== newPassword.repeatPassword
                    ? true
                    : false
                }
              >
                Update Password
              </Button>
            </DialogTrigger>
            {user.password ===
            CryptoJS.SHA256(newPassword.currentPassword).toString(
              CryptoJS.enc.Base64
            ) ? (
              <DialogContent>
                <DialogHeader>
                  <DialogTitle
                    className="pb-1"
                    style={{ color: colors.secondary.default }}
                  >
                    Are you sure?
                  </DialogTitle>
                  <DialogDescription>
                    Please confirm to update your password.
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  <DialogClose asChild>
                    <ShadcnButton
                      onClick={handleUpdatePassword}
                      variant="default"
                    >
                      Update
                    </ShadcnButton>
                  </DialogClose>
                </DialogFooter>
              </DialogContent>
            ) : (
              <DialogContent>
                <DialogHeader>
                  <DialogTitle
                    className="pb-1"
                    style={{ color: colors.secondary.default }}
                  >
                    Invalid Password!
                  </DialogTitle>
                  <DialogDescription>
                    The password you have entered does not match this account's
                    current password!
                  </DialogDescription>
                </DialogHeader>
              </DialogContent>
            )}
          </Dialog>
        </Box>

        <Divider sx={{ my: 2, width: "100%" }} />

      </Box>
    </>
  );
}

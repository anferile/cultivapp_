const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const config = require('../config');
const userRepo = require('../repositories/user.repository');
const {
  BadRequestError,
  UnauthorizedError,
  ConflictError,
  NotFoundError,
} = require('../utils/errors');

function signToken(user) {
  return jwt.sign(
    { sub: user.id, role: user.role, email: user.email },
    config.jwt.secret,
    { expiresIn: config.jwt.expiresIn }
  );
}

function publicUser(user) {
  if (!user) return null;
  // Strip password
  // eslint-disable-next-line no-unused-vars
  const { password, ...safe } = user;
  return safe;
}

async function register({ fullName, email, contact, password }) {
  const existing = await userRepo.findByEmail(email);
  if (existing) throw new ConflictError('El email ya está registrado');
  const hash = await bcrypt.hash(password, config.bcrypt.saltRounds);
  const user = await userRepo.create({
    fullName,
    email,
    contact: contact || null,
    password: hash,
  });
  const token = signToken(user);
  return { user: publicUser(user), token };
}

async function login({ email, password }) {
  const user = await userRepo.findByEmail(email);
  if (!user) throw new UnauthorizedError('Credenciales inválidas');
  const ok = await bcrypt.compare(password, user.password);
  if (!ok) throw new UnauthorizedError('Credenciales inválidas');
  const token = signToken(user);
  return { user: publicUser(user), token };
}

async function recover({ email }) {
  // MVP: only confirm whether the email exists. A real flow would email a token.
  const user = await userRepo.findByEmail(email);
  if (!user) throw new NotFoundError('No existe usuario con ese email');
  return {
    message:
      'Si el email existe, se enviarán instrucciones de recuperación. (MVP: integración futura con servicio de correo)',
  };
}

async function me(userId) {
  const user = await userRepo.findById(userId);
  if (!user) throw new NotFoundError('Usuario no encontrado');
  return publicUser(user);
}

async function updateProfile(userId, { fullName, contact }) {
  if (!fullName && !contact) throw new BadRequestError('Nada que actualizar');
  const user = await userRepo.update(userId, {
    ...(fullName && { fullName }),
    ...(contact !== undefined && { contact }),
  });
  return publicUser(user);
}

module.exports = { register, login, recover, me, updateProfile, signToken };

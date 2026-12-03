<?php
// Startseite: kein öffentlicher Inhalt. Kunden bekommen einen persönlichen Link.
require __DIR__ . '/inc/bootstrap.php';
header('Location: admin/');

<?php
// Fetch NEPSE daily data (example endpoint)
$url = "https://nepalstock.com/api/nots/securityDailyTradeStat/0";

$ch = curl_init($url);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
$response = curl_exec($ch);
curl_close($ch);

// Return JSON
header("Content-Type: application/json");
echo $response;
?>

<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Suite;

class SuiteController extends Controller
{
    public function index()
    {
        return response()->json(
            Suite::withCount('clientes')->orderBy('nombre')->get()
        );
    }
}

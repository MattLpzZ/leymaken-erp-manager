<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Cliente;
use App\Models\Suite;

class DashboardController extends Controller
{
    public function index()
    {
        $clientes = Cliente::with('suite')->get();

        $bySuite = $clientes
            ->filter(fn($c) => $c->suite)
            ->groupBy(fn($c) => $c->suite->slug)
            ->map(fn($group, $slug) => [
                'suite' => $slug,
                'count' => $group->count(),
                'color' => $group->first()->suite->color,
            ])
            ->values();

        $byPlan = $clientes
            ->groupBy('plan')
            ->map(fn($g, $plan) => ['plan' => $plan, 'count' => $g->count()])
            ->values();

        return response()->json([
            'total_clientes'   => $clientes->count(),
            'clientes_activos' => $clientes->where('status', 'activo')->count(),
            'clientes_trial'   => $clientes->where('status', 'trial')->count(),
            'by_suite'         => $bySuite,
            'by_plan'          => $byPlan,
            'recientes'        => $clientes->sortByDesc('created_at')->take(5)->values(),
        ]);
    }
}

<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Location;
use Illuminate\Support\Facades\Storage;

class AdminLocationController extends Controller
{
    // 1. GET ALL
    public function index()
    {
        $locations = Location::orderBy('name', 'asc')->get()->map(function($loc) {
            $loc->image_url = $loc->image ? asset('storage/' . $loc->image) : null;
            return $loc;
        });
        return response()->json($locations);
    }

    // 2. CREATE (Tambah Lokasi + Link Maps)
    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string',
            'city' => 'required|string',
            'address' => 'required|string',
            'maps_link' => 'nullable|url', // Validasi URL Link Maps
            'image' => 'nullable|image|max:2048'
        ]);

        $data = $request->except('image');

        if ($request->hasFile('image')) {
            $data['image'] = $request->file('image')->store('locations', 'public');
        }

        $location = Location::create($data);

        return response()->json(['message' => 'Lokasi berhasil ditambahkan', 'data' => $location]);
    }

    // 3. UPDATE (Edit Lokasi + Link Maps)
    public function update(Request $request, $id)
    {
        $location = Location::findOrFail($id);
        
        // Validasi
        $request->validate([
            'name' => 'sometimes|required|string',
            'city' => 'sometimes|required|string',
            'address' => 'sometimes|required|string',
            'maps_link' => 'nullable|url', // Validasi URL
        ]);

        $data = $request->except('image');

        if ($request->hasFile('image')) {
            if ($location->image) Storage::disk('public')->delete($location->image);
            $data['image'] = $request->file('image')->store('locations', 'public');
        }

        $location->update($data);

        return response()->json(['message' => 'Lokasi berhasil diupdate', 'data' => $location]);
    }

    // 4. DELETE
    public function destroy($id)
    {
        $location = Location::findOrFail($id);
        if ($location->image) Storage::disk('public')->delete($location->image);
        $location->delete();

        return response()->json(['message' => 'Lokasi berhasil dihapus']);
    }
}
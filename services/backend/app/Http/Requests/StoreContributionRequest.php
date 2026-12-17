<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreContributionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [

            'policy_version' => [
                'required',
                'string',
                Rule::in([
                    config('contributions.policy_version'),
                ]),
            ],

            'consent' => [
                'required',
                'accepted',
            ],

            'public_gallery' => [
                'sometimes',
                'boolean',
            ],

            'public_dataset' => [
                'sometimes',
                'boolean',
            ],

            'photos' => [
                'required',
                'array',
                'list',
                'min:1',
                'max:' . config('contributions.max_photos'),
            ],

            'photos.*' => [
                'required',
                'array:file,orientation,observed_on,notes',
            ],

            'photos.*.file' => [
                'bail',
                'required',
                'file',
                'image',
                'mimetypes:' . implode(
                    ',',
                    config('contributions.allowed_mime_types')
                ),
                'max:' . config('contributions.max_photo_size_kb'),
                'dimensions:max_width=10000,max_height=10000',
            ],

            'photos.*.orientation' => [
                'nullable',
                Rule::in([
                    'dorsal',
                    'ventral',
                    'lateral',
                    'frontal',
                    'oblique',
                    'unknown',
                ]),
            ],

            'photos.*.observed_on' => [
                'nullable',
                'date_format:Y-m-d',
                'before_or_equal:today',
            ],

            'photos.*.notes' => [
                'nullable',
                'string',
                'max:2000',
            ],

        ];
    }

    public function messages(): array
    {
        return [

            'consent.accepted' =>
            'Tu dois autoriser l’utilisation des photographies.',

            'policy_version.in' =>
            'Les conditions de contribution ont changé.',

            'photos.required' =>
            'Ajoute au moins une photographie.',

            'photos.min' =>
            'Ajoute au moins une photographie.',

            'photos.max' =>
            'Tu peux ajouter au maximum cinq photographies.',

            'photos.*.file.image' =>
            'Le fichier doit être une image valide.',

            'photos.*.file.mimetypes' =>
            'Les formats acceptés sont JPEG, PNG et WebP.',

            'photos.*.file.max' =>
            'Chaque photographie est limitée à 10 Mo.',

            'photos.*.file.dimensions' =>
            'Les dimensions de cette photographie sont trop importantes.',

        ];
    }
}

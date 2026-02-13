import { useState, useEffect, useRef } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Popover, PopoverAnchor, PopoverContent } from '@/components/ui/popover';
import axios from 'axios';

/**
 * @typedef {Object} ClientAutocompleteProps
 * @property {string} [value]
 * @property {(value: string) => void} onChange
 * @property {string} [placeholder]
 */

/**
 * @param {ClientAutocompleteProps} props
 */
export default function ClientAutocomplete({ value, onChange, placeholder = 'e.g., Acme Corp' }) {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState(value || '');
    const [suggestions, setSuggestions] = useState([]);
    const [loading, setLoading] = useState(false);
    /** @type {import('react').RefObject<HTMLInputElement | null>} */
    const inputRef = useRef(null);

    useEffect(() => {
        setQuery(value || '');
    }, [value]);

    useEffect(() => {
        const fetchSuggestions = async () => {
            if (query.length < 1) {
                setSuggestions([]);
                return;
            }

            setLoading(true);
            try {
                const response = await axios.get(route('clients.search'), {
                    params: { q: query },
                });
                setSuggestions(response.data.clients);
            } catch (error) {
                console.error('Error fetching clients:', error);
                setSuggestions([]);
            } finally {
                setLoading(false);
            }
        };

        const debounceTimer = setTimeout(fetchSuggestions, 300);
        return () => clearTimeout(debounceTimer);
    }, [query]);

    /**
     * @param {import('react').ChangeEvent<HTMLInputElement>} e
     */
    const handleInputChange = (e) => {
        const newValue = e.target.value;
        setQuery(newValue);
        onChange(newValue);
        if (newValue.length >= 1) {
            setOpen(true);
        } else {
            setOpen(false);
        }
    };

    /**
     * @param {string} client
     */
    const handleSelectClient = (client) => {
        setQuery(client);
        onChange(client);
        setOpen(false);
    };

    return (
        <div className="grid gap-2">
            <Label>Client Name</Label>
            <Popover open={open} onOpenChange={setOpen}>
                <PopoverAnchor asChild>
                    <Input
                        ref={inputRef}
                        value={query}
                        onChange={handleInputChange}
                        onFocus={() => {
                            if (query.length >= 1) {
                                setOpen(true);
                            }
                        }}
                        placeholder={placeholder}
                        autoComplete="off"
                    />
                </PopoverAnchor>
                <PopoverContent className="w-[--radix-popover-anchor-width] p-0" align="start">
                    {loading ? (
                        <div className="p-2 text-sm text-muted-foreground">Loading...</div>
                    ) : suggestions.length > 0 ? (
                        <div className="max-h-[200px] overflow-y-auto">
                            {suggestions.map((client, index) => (
                                <button
                                    key={index}
                                    type="button"
                                    onClick={() => handleSelectClient(client)}
                                    className="w-full px-3 py-2 text-left text-sm transition-colors first:rounded-t-md last:rounded-b-md hover:bg-accent hover:text-accent-foreground"
                                >
                                    {client}
                                </button>
                            ))}
                        </div>
                    ) : query.length >= 1 ? (
                        <div className="p-2 text-sm text-muted-foreground">No clients found</div>
                    ) : null}
                </PopoverContent>
            </Popover>
        </div>
    );
}

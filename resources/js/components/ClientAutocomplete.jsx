import { useState, useEffect, useRef } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import axios from 'axios';

export default function ClientAutocomplete({ value, onChange, placeholder = 'e.g., Acme Corp' }) {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState(value || '');
    const [suggestions, setSuggestions] = useState([]);
    const [loading, setLoading] = useState(false);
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

    const handleSelectClient = (client) => {
        setQuery(client);
        onChange(client);
        setOpen(false);
    };

    return (
        <div className="grid gap-2">
            <Label>Client Name</Label>
            <Popover open={open && suggestions.length > 0} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                    <div>
                        <Input
                            ref={inputRef}
                            value={query}
                            onChange={handleInputChange}
                            placeholder={placeholder}
                            autoComplete="off"
                        />
                    </div>
                </PopoverTrigger>
                <PopoverContent className="w-[200px] p-0" align="start">
                    {loading ? (
                        <div className="p-2 text-sm text-muted-foreground">Loading...</div>
                    ) : suggestions.length > 0 ? (
                        <div className="max-h-[200px] overflow-y-auto">
                            {suggestions.map((client, index) => (
                                <button
                                    key={index}
                                    type="button"
                                    onClick={() => handleSelectClient(client)}
                                    className="w-full text-left px-3 py-2 text-sm hover:bg-accent hover:text-accent-foreground first:rounded-t-md last:rounded-b-md transition-colors"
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
